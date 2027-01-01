// LC-01 local visual rendering. Pure formatting of already authorised
// projections and confirmed receipts. No world access, rolls or writes.
// Stage art is selected only from the rank row in this authorised record.
import {frontispiece,ornament,checkFigure,checkEquation,checkStyle} from './panel-engraving.mjs';
import {attainedInsignia} from './attainment-art.mjs';
import {panelStyles} from './panel-styles.mjs';
import {personalRecordSections} from './system-windows.mjs';
const text=x=>typeof x==='number'||typeof x==='string'||typeof x==='boolean'?String(x):'';
import {sceneCard,methodCard,renewalCard,escapePanelText as esc} from './chat-templates.mjs';
import {renderAttainmentArchive,renderOriginPreview} from './chronicle-pages.mjs';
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
// Fixed vector paths, with no SVG ids, allow several records in the
// same conversation. A practice seal never stands in for an attained rank.
const corner='<svg class="frond" viewBox="0 0 52 52" aria-hidden="true" fill="none" stroke="currentColor"><path d="M2 51Q3 4 51 2M3 26Q14 21 20 22Q20 13 26 3M6 6Q28 6 25 25Q6 24 6 6ZM11 11L34 34M4 40Q20 37 18 27Q8 27 4 40M40 4Q37 20 27 18Q27 8 40 4"/><path d="M26 26L35 30L38 38L30 35Z" fill="currentColor"/></svg>';
const sprig='<path d="M4 32H112M52 32Q85 6 116 27M52 32Q85 58 116 37M64 32Q83 20 101 32Q83 44 64 32"/><path d="M32 32L39 29L46 32L39 35ZM83 28L87 32L83 36L79 32Z" fill="currentColor"/>';
const emblems={
 ...motifs,
 festival:'M2 4H22L20 19H4ZM4 9H20M7 15H17M9 4L8 19M15 4L16 19M6 21H18M12 1V4',
 artisan:'M12 1L23 12L12 23L1 12ZM4 19L17 6M5 5L19 19M11 5L5 11M13 19L19 13',
 travel:'M12 1L15 9L23 12L15 15L12 23L9 15L1 12L9 9ZM12 1V23M1 12H23',
 noble:'M3 3H21V11Q21 18 12 23Q3 18 3 11ZM6 7L9 10L12 6L15 10L18 7L16 13H8Z',
 temple:motifs.mysticism,military:'M3 2L20 19M4 5L3 2L6 3M21 2L4 19M18 3L21 2L20 5M13 19L19 13M5 13L11 19M16 16L21 21M8 16L3 21',
 academy:'M2 6Q7 3 12 8Q17 3 22 6V20Q17 17 12 22Q7 17 2 20ZM12 8V22M12 1V5M8 2L9 4M16 2L15 4'
};
function engraving(key,frame=true){
 const symbol=Object.hasOwn(emblems,key)?'<path transform="translate(-14 -14) scale(1.167)" stroke="var(--accent)" d="'+emblems[key]+'"/>':
  '<path d="M-15 12Q-8 1 0 -20Q8 1 15 12Q0 7 -15 12ZM0 18Q-18 7 -16 -9Q-2 -3 0 18Q18 7 16 -9Q2 -3 0 18Z" stroke="#e7d2fe"/><path d="M0 -11L4 0L0 11L-4 0Z" fill="#f0d9a4"/>';
 return (frame?corner+corner:'')+'<svg class="seal" aria-hidden="true" viewBox="0 0 285 64" fill="none" stroke="currentColor">'+sprig+
  '<g transform="translate(285 0) scale(-1 1)">'+sprig+'</g><g transform="translate(142.5 32)"><circle r="26"/><circle r="23" stroke-dasharray="1 3"/><path d="M0 -31L33 0L0 31L-33 0Z"/>'+symbol+'</g></svg>';
}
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
function renderRows(rows){
 return (rows??[]).filter(x=>text(x.value)!=='').map(x=>'<dt'+(x.expression?' class="expression"':'')+(Number.isSafeInteger(x.receiptRevision)?' data-receipt-revision="'+x.receiptRevision+'"':'')+'>'+esc(x.label)+(x.change?' <span class="gain">'+esc(x.change)+'</span>':'')+'</dt><dd>'+esc(x.value)+(x.unit?' <small>'+esc(x.unit)+'</small>':'')+'</dd>').join('');
}
// LC-01: combine only records already selected by the caller. The
// character is the header, not an extra status/resource panel. Tabs are
// local presentation; selecting one cannot request an engine action.
const profileSeal=frontispiece('book');
function personalTraits(rows){
 const traits=rows.find(r=>r.label==='Temperament'&&typeof r.value==='string')?.value.split(' · ').filter(Boolean);
 if(!traits?.length)return '';
 const lead=traits.slice(0,3).map(x=>'<span>'+esc(x)+'</span>').join('');
 return '<div class="traits">'+lead+'</div>'+(traits.length>3?'<details class="record-detail"><summary>Temperament</summary><ul>'+
  traits.slice(3).map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></details>':'');
}
function renderSelected(windows,personalRecord){
 const character=windows.find(p=>p.kind==='character');
 if(!character)return windows.map(renderRecord).join('');
 const sections=personalRecord?.sections??personalRecordSections(windows.filter(w=>!['domain','treasury'].includes(w.kind)));
 const groups=sections.map(({title,records})=>({name:title,records:windows.filter(p=>records.includes(p.kind))})).filter(g=>g.records.length);
 const grouped=new Set(groups.flatMap(x=>x.records));
 // A basic identity has no gratuitous tabs or empty sections.
 if(!groups.length||!personalRecord&&groups.length===1&&groups[0].records.length===1)return windows.map(renderRecord).join('');
 const choices=groups.length>1?groups.map((g,i)=>'<input type="radio" name="personal-record" id="personal-record-'+i+'"'+(i===0?' checked':'')+'><label for="personal-record-'+i+'">'+esc(g.name)+'</label>').join(''):'';
 const body=groups.map(g=>'<div class="profile-leaf" aria-label="'+esc(g.name)+'">'+g.records.map(p=>renderRecord(p,true)).join('')+'</div>').join('');
 const profile='<section class="profile" aria-label="Personal record">'+corner+corner+'<div class="profile-heading">'+profileSeal+'<p>THE LIVING CHRONICLE</p><h2>'+esc(character.title)+'</h2>'+ornament+'</div><fieldset class="profile-book'+(groups.length===1?' single':'')+'"><legend>Personal record sections</legend>'+choices+'<div class="profile-body">'+body+'</div></fieldset></section>';
 return windows.map(p=>p===character?profile:grouped.has(p)?'':renderRecord(p)).join('');
}
function renderRecord(p,inside=false,seriesRevision){
 const native=Object.hasOwn(pathFor,p.kind)?pathFor[p.kind]:(Object.hasOwn(motifs,p.kind)?p.kind:null);
 const family=Object.hasOwn(families,p.kind)?families[p.kind]:native==='mysticism'||native==='godhood'?'temple':native==='runic'||native==='transmutation'?'artisan':native?'academy':'ordinary';
 const motif=attainedInsignia(p)||(inside===true&&native?'<svg class="motif" viewBox="0 0 24 24" aria-hidden="true"><path d="'+motifs[native]+'"/></svg>':'');
 const traits=inside===true&&p.kind==='character'?personalTraits(p.rows??[]):'';
 const gained=p.kind==='cultivation'&&p.tone!=='warning'&&p.rows?.find(r=>r.label==='Realm attained');
 const emblem=gained&&attainedInsignia({kind:'martial',rows:[{label:'Realm',value:gained.value}]});
 const rows=renderRows(p.rows?.filter(r=>!(traits&&r.label==='Temperament')&&!(emblem&&r===gained)));
 const disclosure=Number.isSafeInteger(seriesRevision)?'<details>':'<details class="record-detail">';
 const sections=(p.sections??[]).filter(x=>x.rows?.length).map(x=>disclosure+'<summary>'+esc(x.title)+'</summary><dl>'+renderRows(x.rows)+'</dl></details>').join('');
 const meters=(p.meters??[]).filter(x=>Number.isFinite(x.current)&&Number.isFinite(x.maximum)&&x.maximum>0).map(x=>'<div class="measure"><div><span>'+esc(x.label)+'</span><span>'+esc(x.current)+' / '+esc(x.maximum)+(x.unit?' '+esc(x.unit):'')+'</span></div><meter min="0" max="'+x.maximum+'" value="'+Math.max(0,Math.min(x.maximum,x.current))+'"></meter></div>').join('');
 // Ordinary spoken lines belong to narration, not a stat box. Only the
 // exact authorised reply is shown, without synthesising extra speech.
 if(p.kind==='dialogue')return p.dialogue?.reply?'<blockquote class="speech">'+esc(p.dialogue.reply)+'</blockquote>':'';
 const lineage=renderLineage(p.lineage);
 if(!rows&&!meters&&!lineage&&!sections&&!traits&&!emblem&&p.tone!=='warning')return '';
 const single=p.kind==='action'&&p.tone!=='warning'&&p.title==='Action resolved'&&p.rows?.length===1&&
  ['Stamina','Health','Mana'].includes(p.rows[0].label)&&!meters&&!sections&&!lineage;
 if(single)return '<section class="record ordinary" data-kind="action"><div class="cost"><dl>'+rows+'</dl></div></section>';
 const series=Number.isSafeInteger(seriesRevision);
 const insignia=inside===true||series?'':emblem?engraving('martial')+emblem:p.kind==='cultivation'?frontispiece('martial'):engraving(native??family);
 const check=p.kind==='skill-check'?(checkFigure(p)||(p.sections?.length===1?checkFigure(p.sections[0]):'')):'';
 const rank=inside===true&&native&&motif.includes('class="attainment"');
 const headline=rank?'<div class="earned">'+motif+'<h2>'+esc(p.title)+'</h2></div>':'<h2>'+motif+esc(p.title)+'</h2>';
 const proof=p.kind==='cultivation'&&p.tone!=='warning'&&p.sections?.some(x=>x.rows.some(r=>r.label==='Action'&&r.value==='prove'));
 const heading=emblem?'<p class="folio">'+esc(p.title)+' · Realm attained</p>':proof?'<p class="folio">Martial · Foundation proof</p>':'';
 const change=p.kind==='skill-check'&&p.rows?.find(r=>r.label==='Practice'&&r.change);
 const gauge=/^(\d+) \/ (\d+)$/.exec(change?.value);
 const progress=gauge&&+gauge[2]>0?'<div class="gauge" aria-hidden="true"><i style="width:'+Math.min(100,100*Number(gauge[1])/Number(gauge[2]))+'%"></i></div>':'';

 const content=check+(rows?'<dl>'+rows+'</dl>':'')+progress+traits+meters+lineage+sections;
 if(series)return '<section data-receipt-revision="'+seriesRevision+'"'+(p.tone==='warning'?' class="warning"':'')+'>'+headline+content+'</section>';
 return '<section class="record '+family+(p.tone==='warning'?' warning':'')+'" data-kind="'+esc(p.kind)+'">'+insignia+heading+(emblem?'<h2>'+esc(gained.value)+'</h2>':headline)+content+'</section>';
}
const css=`
.record,.profile{position:relative;box-sizing:border-box;border:1px solid #c7a569;outline:1px solid #645234;outline-offset:-6px}
.frond{position:absolute;width:clamp(35px,12%,57px);height:auto;top:2px;left:2px;color:#c5a368;pointer-events:none}
.profile .frond{width:clamp(32px,10%,54px)}
.frond+.frond{left:auto;right:2px;transform:scaleX(-1)}
.seal{display:block;height:3.5rem;width:92%;max-width:303px;margin:-.45rem auto .2rem;color:#d5b574}
.record .gain{font-variant-numeric:tabular-nums;color:#d1b8ec;margin-left:.35rem}
.record[data-kind="skill-check"]>dl{color:#fae4b2;font:1rem/1.5 Georgia,serif;grid-template-columns:minmax(0,3fr) minmax(0,2fr)}
.record[data-kind="skill-check"]>dl dt{color:#f0d9a4}
.record[data-kind="skill-check"] .record-detail{margin:.4rem 0 0;padding:.1rem 0}
.record[data-kind="skill-check"] .record-detail dl{font-size:.875rem;color:#e3dbee;line-height:1.5}
.record-detail summary::-webkit-details-marker{display:none}
.record-detail summary:after{float:right;content:"+"}
.record-detail[open]>summary:after{content:"−"}
.record-detail>summary:focus-visible{outline:2px solid #f0d9a4;outline-offset:2px}
.record-detail dt.expression,.record-detail dt.expression+dd{border-top:1px solid #68583f;margin-top:.45rem;padding-top:.6rem;color:#f0d9a4}
.record-detail dt.expression+dd{font-family:Georgia,serif;font-weight:600}
@media(max-width:480px){.profile .record-detail dt.expression+dd{border:0;padding-top:0}}
.profile .record{outline:0}

.record .attainment{width:3.2rem;height:3.2rem;flex:none;vertical-align:middle;margin-right:.5rem}
:root{color-scheme:dark;background:#121120;color:#e8e2ec;font-family:system-ui,sans-serif}body{margin:0}main{margin:auto}header{color:#cfb982;border-bottom:1px solid #8e7950;padding:.4rem 0 .9rem;letter-spacing:.16em;font-size:.78rem}header span{display:block;color:#b9b2c5;letter-spacing:0;margin-top:.4rem}.record{--accent:#c7ad77;overflow-wrap:anywhere}.record h2{display:flex;align-items:center;gap:.7rem;margin:0 0 .8rem;padding-bottom:.65rem;border-bottom:1px solid #68583f;color:var(--accent);font:600 1.18rem Georgia,serif}.academy{--accent:#c4b2ef}.military{--accent:#e0ad94}.noble{--accent:#e5c88d}.temple{--accent:#eee2bc}.artisan{--accent:#d3c09d}.travel{--accent:#b8c5ac}.warning h2{color:#efbbab}.motif{width:1.6rem;height:1.6rem;flex:none;fill:none;stroke:currentColor;stroke-width:1.2;stroke-linejoin:round}.record dl{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:.55rem 1rem;margin:0}.record dd{margin:0;text-align:right;font-variant-numeric:tabular-nums;color:#ffebbe}.record small{color:#bdb5cc}.measure{margin-top:.85rem}.measure div{display:flex;justify-content:space-between;gap:.6rem;font-size:.85rem}.measure meter{width:100%;height:.7rem;accent-color:var(--accent)}.lineage{list-style:none;padding:0;margin:.8rem 0 0}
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
.speech{border-left:2px solid #9a855b;padding:.4rem 1rem;margin:1rem 0;color:#ede4d3;white-space:pre-wrap;overflow-wrap:anywhere}.notice{color:#d7b3a7}.meta{font-size:.82rem;color:#bdb5cc}.catalogue{font-size:.86rem;color:#c7becf}details{margin:1rem 0}summary{cursor:pointer;color:#d8c391}li{padding:.2rem 0}.profile{overflow-wrap:anywhere}.profile-heading{text-align:center;color:#f0d9a4}.profile-heading p{font-size:.65rem;letter-spacing:.18em;color:#b49a60;margin:.6rem 0}.profile-heading h2{font:600 1.6rem Georgia,serif;margin:.4rem 0}.profile-seal{width:4rem;height:4rem;color:#b49a60}.inscription{display:flex;align-items:center;gap:.5rem;color:#b49a60;margin:.8rem 0;font-size:.6rem}.inscription:before,.inscription:after{content:"";height:1px;flex:1;background:#645234}.profile-book{border:0;margin:0;padding:0;min-width:0;display:flex;flex-wrap:wrap;gap:.35rem}.profile-book legend{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}.profile-book input{position:absolute;opacity:0;width:1px;height:1px}.profile-book label{display:grid;place-items:center;box-sizing:border-box;min-height:44px;flex:1 1 auto;text-align:center;font-size:.8rem;color:#c7b6d9;padding:.55rem .3rem;border-bottom:1px solid #645234;cursor:pointer}.profile-book input:checked+label{color:#f0d9a4;border-bottom:2px solid #b49a60;background:#211b31}.profile-book input:focus-visible+label{outline:2px solid #e1c98f;outline-offset:2px}.profile-body{width:100%;min-width:0}.profile-leaf{display:none}.profile-book.single .profile-leaf,.profile-book input:nth-of-type(1):checked~.profile-body .profile-leaf:nth-child(1),.profile-book input:nth-of-type(2):checked~.profile-body .profile-leaf:nth-child(2),.profile-book input:nth-of-type(3):checked~.profile-body .profile-leaf:nth-child(3),.profile-book input:nth-of-type(4):checked~.profile-body .profile-leaf:nth-child(4),.profile-book input:nth-of-type(5):checked~.profile-body .profile-leaf:nth-child(5){display:block}.profile .record{background:transparent;border:0;border-bottom:1px solid #645234;border-radius:0}.profile .record:last-child{border-bottom:0}.profile .record[data-kind="character"] h2{display:none}.profile .record-detail{margin:.5rem 0}
.profile-heading h2{line-height:1.25;text-wrap:balance}.profile-book label{line-height:1.3}
.profile .record>dl{line-height:1.44;grid-template-columns:minmax(0,2fr) minmax(0,3fr)}
.profile [data-kind="history"] dl,.profile .record-detail dl{grid-template-columns:fit-content(37%) minmax(0,1fr)}
.profile [data-kind="history"] dd,.profile .record-detail dd{text-align:left;line-height:1.55}
.profile [data-kind="history"] dt{font:italic 1rem/1.55 Georgia,serif;color:#ddc48d}
.profile [data-kind="history"] dd+dt,.profile [data-kind="history"] dd~dd{border-top:1px solid #4d4156;padding-top:.75rem}
.profile .record-detail summary{padding:.65rem 0;min-height:1.5rem}
.profile .record dt{font-size:.91rem}
@media(max-width:480px){.profile{padding:1rem}.profile-book label{flex-basis:38%;font-size:.9rem}.profile .record>dl{gap:.6rem}.lineage .pair strong:nth-child(-n+2){width:calc(100% - .45rem)}.lineage strong{width:67%}.profile .record{padding:.55rem 0}.profile .record-detail dl{display:block}.profile .record-detail dd{margin:0 0 .55rem}}
@media(max-width:380px){.record dl{gap:.55rem}.record h2{font-size:1.05rem}}
main{max-width:38rem;padding:0 clamp(0px,1vw,8px)}
.profile,.record{background:radial-gradient(ellipse at 50% 0,#49305e55,transparent 56%),linear-gradient(145deg,#19142c,#121020 70%);color:#f1e7f5;font:15px/1.45 Georgia,serif;box-shadow:inset 0 0 25px #08071a77;padding:1.4rem 1.5rem;margin:.35rem auto}
.profile{padding:1.1rem;max-width:34rem}
.profile-heading .crest,.record .crest{display:block;width:92%;max-width:330px;margin:auto;color:#d4b16e}
.profile-heading .lace{display:block;width:85%;max-width:290px;height:32px;margin:0 auto 5px;color:#d4b16e}
.profile-heading p,.record .folio{font:11px/1.4 Georgia,serif;color:#e5c68c;letter-spacing:.2em;text-align:center;text-transform:uppercase;margin:.25rem 0}
.profile-heading h2{font:normal clamp(28px,7vw,36px)/1.13 Georgia,serif;margin:.4rem auto 0;color:#ffe4ab;text-shadow:0 0 13px #ffcd7860}
.profile-book{gap:.15rem}
.profile-book label{font:15px/1.2 Georgia,serif;letter-spacing:.02em;background:#1b1830;border:1px solid #594568;color:#e6d5fb;padding:.35rem .3rem}
.profile-book label:hover,.profile-book input:checked+label{background:linear-gradient(#65508266,#312044);border:1px solid #b69862;color:#ffe2a1;box-shadow:inset 0 -3px #bb995c56}
.profile .record{box-shadow:none;padding:.5rem .2rem;margin:.4rem auto}
.profile-body .traits{display:flex;justify-content:center;flex-wrap:wrap;gap:.35rem;margin:1rem auto .5rem}
.traits span{font:italic 15px/1.5 Georgia,serif;color:#edd7ff;background:linear-gradient(90deg,#392a4e,#453559,#392a4e);padding:.15rem .7rem;border-block:1px solid #775987}
.profile .record-detail li{color:#ddd3ec;line-height:1.5;list-style:disclosure-closed;padding-left:.2rem}
.profile .record-detail li::marker{color:#b89a5c;font-size:.65rem}
.profile .earned{display:flex;align-items:center;justify-content:center;gap:1rem;border-bottom:1px solid #816644;margin:0 0 1rem;padding-bottom:.5rem}
.profile .earned .attainment{width:clamp(68px,20vw,104px);height:auto;margin:0}
.profile .earned h2{border:0;padding:0;margin:0;font:normal 23px/1.2 Georgia,serif}
.record>.seal+.attainment{display:block;margin:-.5rem auto .4rem;width:106px;height:auto;filter:drop-shadow(0 0 14px #f5af664d)}
.record .gauge{height:6px;margin:.86rem 0 .25rem;background:#3b2c52;box-shadow:0 0 0 1px #776196;border-radius:3px;overflow:hidden}
.record .gauge i{display:block;height:100%;background:linear-gradient(90deg,#9371cc,#e2c5ff)}
.record .measure{color:#f8db99;line-height:1.45}
.record .measure div{font-size:15px}
.record .measure meter{display:block;margin-top:.4rem;appearance:none;height:8px;border:1px solid #8e6d4a;background:#2c2438;border-radius:5px;overflow:hidden}
.record .measure meter::-webkit-meter-bar{background:#2c2438;border:0;height:8px}
.record .measure meter::-webkit-meter-optimum-value{background:linear-gradient(90deg,#966cc6,#f2cf8e)}
.record .measure meter::-moz-meter-bar{background:linear-gradient(90deg,#966cc6,#f2cf8e)}
.record .lineage strong{border-radius:3px;background:radial-gradient(ellipse at top,#402e55,#211833);box-shadow:inset 0 0 0 3px #20182f,inset 0 0 0 4px #665335;border-color:#cbad72;color:#ffe8b8;font-size:16px;line-height:1.32;padding:.8rem .5rem}
.record .lineage span{font:italic 15px Georgia,serif}
.record .lineage span:before,.record .lineage span:after{height:.86rem}
.record.military{background:radial-gradient(ellipse at top,#55293c,#1c1322 75%)}
.record.artisan{background:radial-gradient(ellipse at top,#543529,#19131e 75%)}
.record.travel{background:radial-gradient(ellipse at top,#244044,#121323 75%)}
.record.temple{background:radial-gradient(ellipse at top,#504344,#20192c 71%)}
.record .seal+h2{text-wrap:balance}
.record .seal+h2,.record .crest+h2,.record .folio+h2{text-align:center;justify-content:center;font:normal clamp(22px,5.8vw,27px)/1.2 Georgia,serif;color:#ffe3a8;letter-spacing:.015em;margin:.35rem auto .85rem}
.record.warning h2{color:#ffb99d}
.record dt,.profile .record dt{color:#d5c8e3;font-size:15px}
.record-detail{border-top:1px solid #78603f;padding:0;margin:.75rem 0 0}
.record-detail summary{list-style:none;font:15px/1.4 Georgia,serif;color:#e1c68e;min-height:44px;align-content:center;padding:0}
.record-detail summary:hover{color:#fff2cc}
.record-detail[open] summary{color:#f7dfa6}
.record-detail dl{margin-top:.6rem;padding-bottom:.6rem}
.record[data-kind="action"]:has(.cost){padding:.72rem 1rem}
.record .cost{width:100%;margin:auto}
.record .cost dl{margin:auto;max-width:16rem;align-items:center}
.record .cost dt:before,.record .cost dd:after{content:"✧";padding:0 .5rem;color:#c89d59}
.record .cost dd{font:normal 18px Georgia,serif}
.record[data-kind="skill-check"] .gain{color:#a2e8d2}
${checkStyle.replace(/(^|\n|,)\./g,'$1.record .')}
@media(max-width:420px){.record{padding:1.15rem}.profile{padding:.95rem}.profile-book label{flex-basis:38%}.profile .record>dl{grid-template-columns:minmax(0,2fr) minmax(0,3fr)}.record .cost dt:before,.record .cost dd:after{padding:0 .2rem}}

`;
// Scope this flat, static sheet once, including grouped selectors inside
// media queries. Embedded readers may support details but lack CSS nesting.
// Only receipt elements belong in chat. Never style the surrounding page.
const receiptCss=css.replace(/([^{}]+)\{([^{}]*)\}/g,(_,group,rules)=>{
 const selectors=group.split(',').map(x=>x.trim())
  .filter(x=>/^(?:\.(?:record|seal|frond|gain|academy|military|noble|temple|artisan|travel|warning|motif|measure|lineage)|details|summary)\b/.test(x));
 return selectors.length?selectors.map(x=>'.elyndra-receipt '+x).join(',')+'{'+rules+'}':'';
});
// Keep changes in view. Put the exact check, method and modifiers behind
// a native disclosure. Keep warnings visible even when no resource changed.
function checkSummary(windows){
 if(!windows.every(p=>p.kind==='skill-check'||p.kind==='action'&&!p.work))return;
 const checks=windows.filter(p=>p.kind==='skill-check');
 if(!checks.length||windows.some(p=>p.sections?.length||p.meters?.length))return;
 // Plain successful or failed checks keep all terms, even without XP.
 if(checks.length===1&&checkFigure(checks[0])){
  const c=checks[0],skill=c.practice?.skill??checkEquation(c)?.label;
  const warning=windows.find(p=>p.tone==='warning');
  const name=skill?skill[0].toUpperCase()+skill.slice(1):c.title;
  const rows=windows.flatMap(p=>p===c?c.rows.filter(r=>['Stamina','Practice'].includes(r.label)):p.rows);
  const gain=rows.find(r=>r.label==='Practice');
  if(gain&&c.practice&&Number.isSafeInteger(c.practice.current)){
   const {current,next}=c.practice;
   rows[rows.indexOf(gain)]={label:'Practice',change:gain.value,value:next===undefined?current:current+' / '+next};
  }
  return {kind:'skill-check',title:name+(warning?' · '+warning.title:''),tone:warning?.tone,rows,
   sections:[{title:c.title+' · Breakdown',rows:c.rows.filter(r=>!['Practice','Stamina'].includes(r.label))}]};
 }
 if(checks.some(p=>!p.practice))return;
 const rows=[],sections=[];
 for(const p of windows){
  if(p.kind==='action'){rows.push(...p.rows);continue;}
  const {skill,current,next}=p.practice;
  const subject=skill[0].toUpperCase()+skill.slice(1);
  const change=p.rows.find(x=>x.label==='Practice')?.value;
  rows.push({label:subject,change,value:next===undefined?current:current+' / '+next});
  rows.push(...p.rows.filter(x=>x.label==='Stamina'));
  sections.push({title:subject+' · '+p.title,rows:p.rows.filter(x=>!['Practice','Stamina'].includes(x.label))});
 }
 const warning=windows.find(p=>p.tone==='warning');
 return {kind:'skill-check',title:warning?.title??'Practice',tone:warning?.tone,rows,sections};
}
const personalPractice=new Set(['cultivation','martial-techniques','arcaneCultivation','arcane-principles','runicCultivation','runic-patterns','soulCultivation','dimensional','transmutation','covenant','mysticism']);
function compactRecord(windows){
 const checks=checkSummary(windows);
 if(checks)return checks;
 const work=windows.find(p=>p.work);
 const native=windows.find(p=>personalPractice.has(p.kind));
 const primary=native??work;
 if(!primary||windows.some(p=>p.sections?.length||p.meters?.length||p!==primary&&!['action','training-resistance'].includes(p.kind)))return;
 const rows=[],sections=[];
 for(const p of windows){
  const notes=[];
  for(const r of p.rows){
   // Fold only explanatory rows. Keep the costs, gains, earned titles
   // and any other consequences on the face of the receipt.
   if(p.kind==='training-resistance'||['Action','Subject','Skill','Technique','Application','Glyph','Principle'].includes(r.label))notes.push(r);
   else rows.push(r);
  }
  if(notes.length)sections.push({title:p.kind==='training-resistance'?p.title:'Details',rows:notes});
 }
 if(!rows.length)return;
 const warning=windows.find(p=>p.tone==='warning');
 const title=native?.title??'Professional work';
 return {kind:native?.kind??'career',title:warning?title+' · '+warning.title:title,tone:warning?.tone,rows,sections};
}
function renderReceipts(steps,chat=false){
 const output=[],checks=[];
 function flush(){
  if(!checks.length)return;
  const p=checks[0].summary;
  const rows=checks.flatMap(({revision,summary})=>summary.rows.map((r,i)=>i?r:{...r,receiptRevision:revision}));
  output.push(renderRecord({...p,rows,sections:checks.flatMap(x=>x.summary.sections)}));
  checks.length=0;
 }
 for(const step of steps){
  const revision=step.receiptRevision;
  const windows=step.action.windows.filter(p=>!chat||p.kind!=='dialogue');
  const summary=compactRecord(windows);
  if(summary?.kind==='skill-check'&&!summary.tone&&!checkFigure(summary.sections[0])){checks.push({revision,summary});continue;}
  flush();
  const body=summary?renderRecord(summary):windows.map(renderRecord).join('');
  if(body)output.push('<div data-receipt-revision="'+esc(revision)+'">'+body+'</div>');
 }
 flush();
 return output.join('');
}
// In-chat receipt fragment. The batch step's positive player marker
// survives JSON transport. No dialogue, authoring, grounding, NPC decision,
// private pupil report or current-state value is used as an action receipt.
function pendingReceipts(result,afterReceiptRevision){
 if(!Number.isSafeInteger(afterReceiptRevision))throw Error('invalid receipt cursor');
 const batch=Array.isArray(result?.steps);
 const source=batch&&['committed','confirmed'].includes(result.status)?
  result.steps.filter(s=>s.playerReceipt===true&&s.status==='committed'&&!s.npcAction&&!s.world):
  !batch&&result?.status==='committed'&&result.current&&result.action?[result]:[];
 const seen=new Set(),groups=[];
 for(const step of source){
  const pending=[];
  for(const x of step.activity?.actions??[step]){
   const n=x.receiptRevision;
   if(!Number.isSafeInteger(n)||n<=afterReceiptRevision||seen.has(n)||x.action?.revision!==n||!Array.isArray(x.action.windows))continue;
   seen.add(n);pending.push(x);
  }
  if(pending.length)groups.push({step,pending});
 }
 return groups;
}
// Share the full frame across a sequence of individual dice. Keep every
// title, warning, gauge and native disclosure with its own receipt. This
// path consumes the same selected windows as renderReceipts. A whole
// activity, non-check or richer record retains its original treatment.
// Only the two fixed, trusted engravings share the ink rule in this sheet.
const seriesSeal=engraving('ordinary',false).replace(' fill="none" stroke="currentColor"','');
const seriesCorner=corner.replace(' fill="none" stroke="currentColor"','');
function checkSeries(groups){
 if(!groups.length)return '';
 const entries=[];
 for(const {pending} of groups){
  if(pending.length!==1)return '';
  const [{receiptRevision,action}]=pending;
  const windows=action.windows.filter(p=>p.kind!=='dialogue');
  if(!windows.length)continue;
  const p=checkSummary(windows);
  if(!p||p.sections.length!==1||!checkFigure(p.sections[0])||
   [...p.rows,...p.sections[0].rows].some(r=>r.expression||r.unit))return '';
  entries.push({p,receiptRevision});
 }
 if(!entries.length)return '';
 if(entries.length===1){
  const [{p,receiptRevision}]=entries;
  const body='<div data-receipt-revision="'+receiptRevision+'">'+renderRecord(p)+'</div>';
  return '<div class="elyndra-receipt"><style>'+panelStyles(singleCheckStyle,'<div class="elyndra-receipt">'+body)+'</style>'+body+'</div>';
 }
 const body=entries.map(({p,receiptRevision})=>renderRecord(p,false,receiptRevision)).join(seriesSeal);
 return '<div class="elyndra-receipt ers"><style>'+seriesStyle+'</style><article class="record ordinary" data-kind="skill-check">'+
  seriesCorner+seriesCorner+seriesSeal+body+'</article></div>';
}
// Scoped for embedding without scripts, network access or CSS nesting.
// Reuse the live die and the same vector illustrations at either size.
// Check-only receipts have no equipment, record tabs or work cards. Keep
// the original layout without emitting generic record rules and overrides.
// Rich or mixed records continue to use the general sheet below.
function checkSheet(scope,rules){
 return rules.replace(/([^{}]+)\{([^{}]*)\}/g,(_,group,style)=>
  group.trim().split(',').map(s=>scope+' '+s).join(',')+'{'+style+'}');
}
const checkFrame=`
.record{position:relative;box-sizing:border-box;max-width:36rem;margin:.35rem auto;color-scheme:dark;border:1px solid #c7a569;outline:1px solid #645234;outline-offset:-6px;background:radial-gradient(ellipse at 50% 0,#49305e55,transparent 56%),linear-gradient(145deg,#19142c,#121020 70%);box-shadow:inset 0 0 25px #08071a77;color:#f1e7f5;font:15px/1.45 Georgia,serif;overflow-wrap:anywhere}
.frond{position:absolute;width:clamp(35px,12%,57px);top:2px;left:2px;color:#c5a368;pointer-events:none}
.frond+.frond{left:auto;right:2px;transform:scaleX(-1)}
.seal{display:block;height:3.5rem;width:92%;max-width:303px;margin:-.45rem auto .2rem;color:#d5b574}
.gauge{height:6px;background:#3b2c52;box-shadow:0 0 0 1px #776196;border-radius:3px;overflow:hidden}
.record .gauge i{display:block;height:100%;background:linear-gradient(90deg,#9371cc,#e2c5ff)}
`;
const seriesStyle=checkSheet('.ers',checkFrame+`
svg{fill:none;stroke:currentColor}
.record{padding:clamp(1.15rem,4vw,1.5rem)}
section+.seal{height:2rem;margin:.35rem auto}
h2{text-align:center;text-wrap:balance;font:clamp(22px,5.8vw,27px)/1.2 Georgia,serif;color:#ffe3a8;margin:.4rem auto}
.warning h2{color:#ffb99d}
dl{display:grid;grid-template-columns:1fr 1fr;gap:.55rem;margin:0;font-variant-numeric:tabular-nums;color:#f0d9a4}
dd{margin:0;text-align:right;color:#ffebbe}
.gain{color:#a2e8d2}
.gauge{margin:.86rem 0}
details dl{font-size:.875rem;color:#e3dbee;margin:.6rem 0}
summary{border-top:1px solid #78603f;min-height:44px;align-content:center;color:#e1c68e;cursor:pointer}
summary:hover{color:#fff2cc}
summary:focus-visible{outline:2px solid #f0d9a4}
`+checkStyle);
const singleCheckStyle=checkSheet('.elyndra-receipt',checkFrame+`
.record{padding:1.4rem 1.5rem}
h2{display:flex;justify-content:center;align-items:center;text-align:center;text-wrap:balance;font:clamp(22px,5.8vw,27px)/1.2 Georgia,serif;color:#ffe3a8;letter-spacing:.015em;margin:.35rem auto .85rem;padding-bottom:.65rem;border-bottom:1px solid #68583f}
.warning h2{color:#ffb99d}
dl{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:.55rem 1rem;margin:0}
dd{margin:0;text-align:right;font-variant-numeric:tabular-nums;color:#ffebbe}
dt{color:#d5c8e3}
.record>dl{font:1rem/1.5 Georgia,serif;grid-template-columns:minmax(0,3fr) minmax(0,2fr)}
.record>dl dt{font-size:15px;color:#f0d9a4}
.gain{margin-left:.35rem;font-variant-numeric:tabular-nums;color:#a2e8d2}
.record .gauge{margin:.86rem 0 .25rem}
.record-detail{border-top:1px solid #78603f;padding:.1rem 0;margin:.4rem 0 0}
.record-detail dl{margin-top:.6rem;padding-bottom:.6rem;font-size:.875rem;color:#e3dbee;line-height:1.5}
.record-detail dt{font-size:15px}
.record-detail summary{cursor:pointer;list-style:none;font:15px/1.4 Georgia,serif;color:#e1c68e;min-height:44px;align-content:center}
.record-detail summary::-webkit-details-marker{display:none}
.record-detail summary:after{float:right;content:"+"}
.record-detail[open]>summary:after{content:"−"}
.record-detail>summary:focus-visible{outline:2px solid #f0d9a4;outline-offset:2px}
.record-detail summary:hover{color:#fff2cc}
.record-detail[open] summary{color:#f7dfa6}
`+checkStyle.replace(/(^|\n|,)\./g,'$1.record .'))+
 '@media(max-width:380px){.elyndra-receipt dl{gap:.55rem}}@media(max-width:420px){.elyndra-receipt .record{padding:1.15rem}}';
function receiptFragment(groups){
 const series=checkSeries(groups);
 if(series)return series;
 const chunks=[],steps=[];
 for(const {step,pending} of groups){
  // Long, repeated activities have a single overview. Do not reissue
  // totals for an activity that straddles the presentation cursor.
  if(pending.length>1&&step.activity&&pending.length===step.activity.completed){
   chunks.push(renderReceipts(steps.splice(0),true),renderActivity(step.activity,pending,true));
  }else steps.push(...pending);
 }
 const body=chunks.join('')+renderReceipts(steps,true);
 const root='<div class="elyndra-receipt">';
 return body?root+'<style>.elyndra-receipt{color-scheme:dark;color:#e8e2ec;font:15px/1.45 system-ui,sans-serif;max-width:36rem;margin:auto;}'+panelStyles(receiptCss,root+body)+'</style>'+body+'</div>':'';
}
function duration(seconds){return [Math.floor(seconds/86400)?Math.floor(seconds/86400)+'d':null,Math.floor(seconds%86400/3600)?Math.floor(seconds%86400/3600)+'h':null,Math.floor(seconds%3600/60)?Math.floor(seconds%3600/60)+'m':null,seconds%60?seconds%60+'s':null].filter(Boolean).join(' ')||'0s';}
function renderActivity(a,steps,chat=false){
 const rows=[{label:'Actions completed',value:a.completed+' / '+a.requested},{label:'World time elapsed',value:duration(a.elapsed)},...(a.remaining!==undefined?[{label:'Authorised time remaining',value:duration(a.remaining)}]:[]),{label:'Stopped',value:a.stop.replaceAll('-',' ')}];
 if(a.totals&&steps.length===a.completed){rows.push({label:'Successful actions',value:a.totals.successful});if(a.totals.failed)rows.push({label:'Failed actions',value:a.totals.failed});}
 const totals=steps.length===a.completed&&a.totals?.rows.length?renderRecord({kind:'activity-totals',title:'Recorded activity changes',rows:a.totals.rows}):'';
 const details=renderReceipts(steps,chat);
 if(chat&&!details&&!totals)return '';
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
 const action=pending?.length?renderActivity(result.activity,pending):committed&&!result.activity&&!already?renderReceipts([result]):'';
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

export function renderReceiptPanel(result,{afterReceiptRevision=-1}={}){
 return receiptFragment(pendingReceipts(result,afterReceiptRevision));
}

// A preview is an isolated document. Dialogue and narration stay in chat.
// Keep model text, including an attempted closing fence, inside the frame.
const fence='\x60\x60\x60';
function previewDocument(body,style=''){
 if(!body)return '';
 return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Elyndra</title><style>'+
  'body{margin:0}summary:focus-visible{outline:2px solid #f0d9a4}'+style+
  '</style></head><body>'+body+'</body></html>';
}
// Multi-record previews can use the same engraved shapes many times.
// Reference only identical static geometry. Keep each SVG viewport, colour,
// and position local. Never introduce IDs in an embeddable receipt fragment.
function sharedEngravings(body){
 if(!body.includes('<svg')||!body.includes('<article class="record ')&&body.indexOf('class="record ')===body.lastIndexOf('class="record '))return body;
 const shapes=new Map();
 const art=/(<svg (?:class="(?:frond|seal|crest)"|viewBox="0 0 104 108")[^>]*>)([\s\S]*?)<\/svg>/g;
 for(const [,,shape] of body.matchAll(art)){
  if(shape.length<80||shape.includes('id="'))continue;
  const previous=shapes.get(shape);
  if(previous)previous.count++;
  else shapes.set(shape,{count:1});
 }
 let i=0;
 return body.replace(art,(svg,tag,shape)=>{
  const item=shapes.get(shape);
  if(!item||item.count===1)return svg;
  if(item.id)return tag+'<use href="#'+item.id+'"/></svg>';
  item.id='eg'+i++;
  return tag+'<g id="'+item.id+'">'+shape+'</g></svg>';
 });
}
function receiptDocument(source,options){
 const {afterReceiptRevision:cursor,panel,current}=options;
 if(!Number.isSafeInteger(cursor)||cursor< -1)throw Error('last shown receipt revision required');
 const groups=pendingReceipts(source,cursor);
 if(!groups.length)return '';
 const actions=groups.flatMap(g=>g.pending);
 // A specialised compact format must account for the whole interval.
 // Otherwise fall back to the ordinary, individual engraved receipts.
 if(panel==='method'&&actions.at(-1)?.success===true){
  const demonstration=actions.at(-1);
  let prior;
  if(actions.length===2&&actions[0].success===true&&groups.every(g=>!g.step.activity)){
   const {receiptRevision:revision,action:{windows}}=actions[0],w=windows[0],r=w?.rows?.[0];
   if(revision<demonstration.receiptRevision&&windows.length===1&&w?.kind==='action'&&w.title==='Action resolved'&&
      !w.work&&!w.sections?.length&&!w.meters?.length&&!w.lineage&&(!w.tone||w.tone==='neutral')&&
      w.rows?.length===1&&r?.label==='Stamina'&&/^-\d+$/.test(r.value)&&!r.change&&!r.unit&&!r.expression)
    prior={revision,value:r.value,check:demonstration.receiptRevision};
  }
  if(actions.length===1||prior){
   const body=methodCard(demonstration.action.windows,options,prior);
   if(body)return previewDocument(body);
  }
 }
 if(panel==='renewal'&&current?.status?.windows&&(!source.unconfirmedRequests?.length)&&
    Number.isSafeInteger(current.revision)&&current.revision===(source.endRevision??source.revision??source.current?.revision)&&
    groups.length===(source.steps?.length??1)&&
    groups.every(({step,pending})=>!step.activity||pending.length===step.activity.completed&&step.activity.completed===step.activity.requested&&
     !step.activity.remaining)&&
    actions.every(x=>x.success===true)){
  const body=renewalCard(current,actions.map(x=>x.action),options);
  if(body)return previewDocument(body);
 }
 return previewDocument(sharedEngravings(receiptFragment(groups)));
}
export function renderChatPanel(source,options={}){
 const {panel,seal}=options;
 let html;
 switch(panel){
  case 'scene':{
   const symbol=seal==='forge'?'forge':Object.hasOwn(emblems,seal)?emblems[seal]:emblems.travel;
   html=previewDocument(sceneCard(source,options,symbol));
   break;
  }
  case 'records':{
   const {windows=[],personalRecord}=source.status??{};
   const body=renderSelected(windows.filter(w=>w.kind!=='dialogue'),personalRecord);
   html=body?previewDocument('<main>'+sharedEngravings(body)+'</main>',panelStyles(css,body)):'';
   break;
  }
  case 'receipt':case 'method':case 'renewal':html=receiptDocument(source,options);break;
  case 'archive':html=renderAttainmentArchive().html;break;
  case 'origin':html=renderOriginPreview(source);break;
  case 'origin-record':html=renderOriginRecord(source);break;
  default:throw Error('unknown chat panel');
 }
 if(!html)return '';
 // The archive and origin contain trusted template literals. Their public
 // catalogue uses encoded JSON. Reject an actual closing line in a script.
 if(panel==='archive'||panel==='origin'){
  if(/^[ \t]*\x60{3}/m.test(html))throw Error('invalid preview boundary');
 }else html=html.replaceAll('\x60','&#96;');
 return fence+'html preview\n'+html+'\n'+fence;
}
