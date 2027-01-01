// LC-01. The in-chat scene from A First Heat, the method development
// disclosure and the morning renewal card. Keep campaign content out of
// the templates. Only the decorative geometry and layout are shared.
import {sceneVista} from './panel-vistas.mjs';
import {panelStyles} from './panel-styles.mjs';
import {frontispiece,ornament,checkFigure,checkStyle} from './panel-engraving.mjs';

export const escapePanelText=value=>['string','number','boolean'].includes(typeof value)
 ?String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])):'';
const esc=escapePanelText;
const clock=d=>{
 if(!Number.isInteger(d?.hour)||!Number.isInteger(d.minute))return '';
 const pad=x=>String(x).padStart(2,'0');
 return (d.hour%12||12)+':'+pad(d.minute)+(d.second?':'+pad(d.second):'')+(d.hour>=12?' PM':' AM');
};
const sceneStyle=`
.ely{background:radial-gradient(ellipse at 50% 5%,#382b46,#1a1629 60%,#100f1b);color:#e9dfd2;font:15px/1.5 Georgia,serif;padding:7px;border:1px solid #b89a5c;border-radius:4px;max-width:530px;margin:auto;box-sizing:border-box;overflow-wrap:anywhere}
.ely *{box-sizing:border-box}
.ely .frame{border:1px solid #6e593b;position:relative;padding:18px 20px 16px;text-align:center;background:radial-gradient(ellipse at 50% 67%,#312044,#131126 56%);isolation:isolate}
.ely .corner{position:absolute;width:58px;height:58px;z-index:1;color:#c2a36b;top:2px;left:2px;pointer-events:none}
.ely .tr{left:auto;right:2px;transform:scaleX(-1)}
.ely .bl{top:auto;bottom:2px;transform:scaleY(-1)}
.ely .br{top:auto;bottom:2px;left:auto;right:2px;transform:scale(-1)}
.ely .brand{max-width:80%;margin:auto;color:#e5c888;letter-spacing:7px;font-size:14px;padding-left:7px;text-shadow:0 1px 12px #fbcc6c88}
.ely .era{color:#d2bde5;font-size:12px;font-style:italic;margin:4px 0 0}
.ely .vista{display:block;width:calc(100% + 40px);margin:0 -20px;aspect-ratio:480/164}
.ely .seal{position:relative;display:block;margin:-31px auto 4px;width:57px;height:57px;filter:drop-shadow(0 2px 8px #0c091e)}
.ely .seal circle:first-of-type{fill:#211831}
.ely h2,.ely .event{text-wrap:balance}
.ely .gem{font-size:9px;color:#ffe097;height:0;position:relative;top:-23px;pointer-events:none}
.ely .lace{width:min(86%,295px);height:32px;display:block;margin:0 auto;color:#d4af6d}
.ely .time{font-variant-numeric:tabular-nums}
.ely summary:focus-visible{outline:2px solid #ffe6af}
.ely summary:hover,.ely details[open] summary{color:#fff0c3;background:linear-gradient(90deg,#b28ad914,transparent)}
.ely .foot{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);align-items:center;gap:9px;margin:4px auto;width:90%}
.ely .foot:before,.ely .foot:after{content:"";height:1px;background:linear-gradient(90deg,transparent,#a78b55)}
.ely .foot:after,.ely .rule:after{transform:scaleX(-1)}
.ely h2{color:#f1dba7;font-size:clamp(26px,6.7vw,34px);font-weight:normal;line-height:1.19;margin:2px 0 6px;letter-spacing:.4px;text-shadow:0 1px 16px #ecba7640}
.ely .ward{font-size:13px;color:#c4afcd;letter-spacing:2px;text-transform:uppercase}
.ely .rule{display:flex;align-items:center;gap:12px;color:#b89a5c;margin:8px 0;font-size:11px}
.ely .rule:before,.ely .rule:after{content:"";height:1px;flex:1;background:linear-gradient(90deg,transparent,#aa8c55)}
.ely .event{font-size:20px;color:#eddbbc;margin:0 0 5px}
.ely .sub{font-size:15px;color:#d7c5eb;font-style:italic;margin-bottom:12px}
.ely details{border-top:1px solid #51435d;text-align:left}
.ely summary{min-height:44px;cursor:pointer;color:#e6cc98;list-style:none;padding:9px 2px;font-size:15px;display:flex;align-items:center;gap:10px}
.ely summary::-webkit-details-marker{display:none}
.ely summary:before{content:"◇";color:#b39562}
.ely summary:after{content:"＋";margin-left:auto;color:#aa92b7;font-size:15px}
.ely details[open] summary:after{content:"−"}
.ely .inside{padding:0 6px 12px 20px;font-size:13px;line-height:1.65;color:#d6ccdc}
.ely .line{display:flex;justify-content:space-between;gap:12px;padding:3px 0}
.ely .line span:last-child{color:#e8cf99;text-align:right}
.ely .date{font-size:13px;color:#d6c3a3;letter-spacing:.4px}
.ely .time{font-size:22px;color:#f0d69a;margin:6px 0 3px;letter-spacing:2px}
.ely .season{font-size:11px;color:#b5a0c9;letter-spacing:3px;text-transform:uppercase}
`;
const corners=`<svg width="0" height="0" aria-hidden="true" style="position:absolute"><defs>
<g id="leaf" fill="none" stroke="currentColor" stroke-width="1">
<path d="M3 46V3H46M7 37V7H37M7 28Q28 28 28 7M4 20Q17 18 19 4M14 30Q32 32 32 14"/>
<path d="M9 23Q11 11 23 9Q20 20 9 23ZM7 36Q16 31 18 37Q12 40 7 36ZM36 7Q31 16 37 18Q40 12 36 7Z" fill="#9c8050"/>
<path d="M3 3L10 10M21 21L26 26M3 41Q24 40 19 25Q15 16 12 28Q11 33 18 31M41 3Q40 24 25 19Q16 15 28 12Q33 11 31 18"/><circle cx="23" cy="23" r="2" fill="#d4b778"/></g></defs></svg>`+
 ['',' tr',' bl',' br'].map(pos=>'<svg class="corner'+pos+'" aria-hidden="true" viewBox="0 0 49 49"><use href="#leaf"/></svg>').join('');
const forge=`<g fill="url(#gold)" stroke="#725636"><path d="M24 48H77L74 55 63 58Q56 62 62 69L69 72V76H33V72L40 69Q46 62 37 58L29 55Z"/>
<path d="M24 48L16 46Q19 53 34 55L37 48Z"/><g transform="rotate(35 52 34)"><rect x="49" y="28" width="5" height="22" rx="1"/><path d="M35 20H63L68 24V31H35Z"/></g></g>`;
function seal(symbol){
 return `<svg class="seal" viewBox="0 0 100 100" aria-hidden="true" fill="none">
 <defs><linearGradient id="gold" x2="0" y2="1"><stop stop-color="#f5dd9f"/><stop offset="1" stop-color="#927345"/></linearGradient></defs>
 <path stroke="#ad9059" d="M50 2L98 50 50 98 2 50Z"/><circle cx="50" cy="50" r="41" stroke="#b59860"/><circle cx="50" cy="50" r="37" stroke="#d5b779" stroke-width=".6"/>
 <path fill="url(#gold)" d="M50 5L55 11 50 17 45 11ZM50 83L55 89 50 95 45 89ZM5 50L11 45 17 50 11 55ZM83 50L89 45 95 50 89 55Z"/>`+
 (symbol==='forge'?forge:'<path transform="translate(20 20) scale(2.5)" fill="none" stroke="#e7bd75" stroke-width=".85" d="'+esc(symbol)+'"/>')+'</svg>';
}
const field=(name,value)=>esc(value)?'<div class="'+name+'">'+esc(value)+'</div>':'';
const rule=mark=>'<div class="rule" aria-hidden="true">'+mark+'</div>';
// A place inside a known location and the short public labels are GM
// narration. Never guess them from a private fact, a roster, or a menu.
export function sceneCard({date:d={},locationName},{place,event,subtitle,sections=[],vista,seal:theme},symbol){
 const title=place||locationName;
 if(!esc(title))throw Error('missing public place');
 const groups=sections.map(({title,rows})=>{
  const lines=rows.filter(x=>esc(x.label)&&esc(x.value)).map(x=>'<div class="line"><span>'+esc(x.label)+'</span><span>'+esc(x.value)+(x.unit?' '+esc(x.unit):'')+'</span></div>').join('');
  return lines&&esc(title)?'<details><summary>'+esc(title)+'</summary><div class="inside">'+lines+'</div></details>':'';
 }).join('');
 const day=[d.day,d.month,d.year].filter(x=>esc(x)).join(' ');
 const date=[d.weekday,day].filter(Boolean).join(' · ');
 const card='<div class="ely"><div class="frame">'+corners+field('brand','ELYNDRA')+
  field('era',d.era)+sceneVista(vista??theme,d.hour)+seal(symbol)+'<h2>'+esc(title)+'</h2>'+field('ward',locationName!==title?locationName:'')+
  (event||subtitle||groups?ornament+field('gem','◆')+field('event',event)+field('sub',subtitle)+groups:'')+
  (date||clock(d)||d.season?rule('◇')+field('date',date)+(clock(d)?'<div class="foot">'+field('time',clock(d))+'</div>':'')+field('season',d.season):'')+'</div></div>';
 return '<style>'+panelStyles(sceneStyle,card)+'</style>'+card;
}

// Both of the compact morning panels use the same nested inscription.
// A short card owns one isolated preview. Emit the final declarations
// once, including the mobile meter, native disclosure and focus rules.
const shortStyle=`
.inscribed{border:1px solid #b49a60;padding:5px;border-radius:5px;color:#eee3ce;font-family:Georgia,serif;max-width:480px;margin:auto;overflow-wrap:anywhere}
.renewal{background:radial-gradient(ellipse at top,#303342,#191823 65%,#100f19)}
.development{background:radial-gradient(ellipse at top,#422e56,#191528 65%,#100e1b)}
.inner{border:1px solid #90734f;padding:15px 18px;text-align:center;background:linear-gradient(135deg,#dab676 0 3px,transparent 4px) top left,linear-gradient(225deg,#dab676 0 3px,transparent 4px) top right}
.crest{display:block;margin:0 auto 5px;width:93%;max-width:318px;color:#dfbc7b}
.kicker{color:#c9ad76;font-size:10px;letter-spacing:3px;text-transform:uppercase}
h2{font-size:clamp(25px,6.5vw,30px);font-weight:normal;color:#f0d9a4;letter-spacing:.02em}
.renewal h2{margin:9px 0 4px}
.development h2{margin:10px 0 3px}
.caption{font-size:15px;line-height:1.4;font-style:italic}
.renewal .caption{color:#bdb1cf}
.development .caption{color:#d1b8ec}
hr{border:none;border-top:1px solid #645234;margin:13px 0}
.values{text-align:left;font-size:15px;line-height:1.8}
.pair{display:flex;justify-content:space-between;gap:10px;line-height:1.4;margin:.55rem 0;color:#dacde8}
.pair span:last-child{text-align:right;color:#f8e2b6}
.gain{color:#a9d9bd;margin-left:.3em}
.track{height:7px;background:#383045;border-radius:3px;margin:7px 0 10px;box-shadow:0 0 0 1px #67547e,inset 0 0 4px #110d1f;overflow:hidden}
.track div{height:100%;background:#b499d7;border-radius:3px}
.renewal .track{margin:0 0 7px}
.renewal .study{margin:7px 0}
.study div{background:linear-gradient(90deg,#9073b8,#e2c7f8)}
.health div{background:#b87883}.stamina div{background:#81b99b}.mana div{background:#83a9db}
.notice{color:#f0d9a4;font-size:14px;padding:8px;background:linear-gradient(90deg,transparent,#bb8d4226,transparent);border:1px solid #76603e;border-inline:0;text-align:center}
details{margin-top:10px;font-size:14px;line-height:1.65;color:#c8bed6}
summary{cursor:pointer;color:#a9d9bd;min-height:44px;align-content:center}
footer{color:#c9ad76;font-size:13px}
${checkStyle}
`;
function shortCard(style,heading,name,caption,body,footer=''){
 const card='<div class="inscribed '+style+'"><div class="inner">'+
  frontispiece(style==='renewal'?'renewal':style==='development melody'?'melody':'star')+field('kicker','✧　'+heading+'　✧')+'<h2>'+esc(name)+'</h2>'+field('caption',caption)+
  '<div class="values">'+body+'</div>'+(footer?'<hr><footer>❖　'+esc(footer)+'　❖</footer>':'')+'</div></div>';
 return '<style>'+panelStyles(shortStyle,card)+'</style>'+card;
}
const melody=`<svg style="display:block" aria-hidden="true" viewBox="0 0 300 32" width="100%" fill="none" stroke="#b49a60" stroke-width="1">
<path d="M5 16H85Q110 -4 130 16L141 16L147 5L154 27L160 16H170Q190 -4 215 16H295"/>
<path d="M65 16Q100 39 130 16M170 16Q200 39 235 16" opacity=".65"/>
<path fill="#e4c687" d="M5 13L8 16L5 19L2 16ZM295 13L298 16L295 19L292 16Z"/></svg>`;
const row=(label,value,change)=>'<div class="pair"><span>'+esc(label)+(change?' <span class="gain">'+esc(change)+'</span>':'')+'</span><span>'+esc(value)+'</span></div>';
const valueOf=(w,label)=>w?.rows?.find(x=>x.label===label)?.value;
const number=n=>n.toLocaleString('en-US');
function bar(current,max,style=''){
 if(!Number.isFinite(current)||!Number.isFinite(max)||max<=0)return '';
 const width=Math.max(0,Math.min(100,Math.round(current/max*10000)/100));
 return '<div class="track '+style+'" aria-hidden="true"><div style="width:'+width+'%"></div></div>';
}
const titleCase=s=>s[0].toUpperCase()+s.slice(1);
// Only one unopposed, completed, successful personal method demonstration
// fits this card. Keep its stamina cost here. Warnings and opposed work use full receipts.
export function methodCard(windows,{subtitle,outcomes=[],seal},leadingCost){
 const check=windows.find(p=>p.kind==='skill-check');
 if(!check?.practice?.skill||valueOf(check,'Method')!=='completed'||windows.some(p=>p.tone==='warning'||
  p.work||p.sections?.length||p.meters?.length||p.lineage||p.rows?.some(r=>r.change||r.unit||r.expression)||
  p!==check&&(p.kind!=='action'||p.rows.some(x=>!['New facts','Stamina'].includes(x.label)))))return '';
 const {skill,current,next}=check.practice;
 const outcome=valueOf(check,'Outcome'),practice=valueOf(check,'Practice');
 if(!outcome?.startsWith('win')||!practice||!Number.isSafeInteger(current))return '';
 const [gain,bonus]=practice.split(' · bonus now '),name=titleCase(skill);
 const [method,theme]=check.rows[0].label.split(' · '),step=check.rows[0].value;
 const score=/^(\d+) [+-]?\d+ = (-?\d+) vs (\d+)$/.exec(valueOf(check,skill));
 const figure=checkFigure(check);
 if(!score||!method||!figure)return '';
 const band=outcome.split(' · ')[1];
 const summary=name+' · '+(band?titleCase(band)+' ':'')+'Success　'+score[2]+' / '+score[3];
 const parts=(valueOf(check,'Modifier')||'').split(' · ').filter(Boolean).map(s=>titleCase(s.replace(/^advantageous /,'favourable conditions ')));
 const details=['Roll '+score[1],...parts].map(esc);
 const notes=outcomes.map(x=>row(x.label,x.value)).join('');
 // Preserve additional observed terms such as the role and method round.
 const terms=check.rows.slice(1).filter(r=>!['Outcome','Modifier','Practice','Stamina',skill].includes(r.label))
   .map(r=>row(r.label,r.value)).join('');
 const extra=windows.filter(p=>p!==check).flatMap(w=>w.rows).filter(r=>r.label!=='Stamina').map(x=>row(x.label,x.value)).join('');
 const costs=windows.flatMap(w=>w.rows.filter(r=>r.label==='Stamina').map(r=>row(r.label,r.value))).join('');
 // A separate earlier cost stays distinct, in order, with the original
 // receipt anchors. Never charge it to the demonstration or total it.
 const prefix=leadingCost?'<div data-receipt-revision="'+leadingCost.revision+'">'+
  row('Earlier step · Stamina',leadingCost.value)+'</div><div data-receipt-revision="'+leadingCost.check+'">':'';
 return shortCard(seal==='melody'?'development melody':'development','METHOD DEVELOPMENT',method,subtitle||[theme,step].filter(Boolean).join(' · '),
  (seal==='melody'?melody:'<hr>')+prefix+figure+notes+(notes?'<hr>':'')+
  row(name,next?number(current)+' / '+number(next):number(current),gain)+bar(current,next)+
  costs+(bonus?field('notice','✦ '+name+' modifier increased to '+bonus+' ✦'):'')+
  '<details><summary>'+esc(summary)+'</summary>'+details.slice(0,2).join(' · ')+(details.length>2?'<br>'+details.slice(2).join(' · '):'')+
  row(check.rows[0].label,step)+row(skill,score[0])+terms+extra+'</details>'+(leadingCost?'</div>':''));
}

// Use only the explicitly selected current windows. A reserve with no
// disclosed maximum is a number, never an invented full bar.
export function renewalCard(scene,actions,{heading='Morning Renewal',period='Sleep',condition}){
 const windows=scene.status?.windows??[];
 const find=k=>windows.find(w=>w.kind===k);
 const actor=find('character'),resources=find('resources');
 if(!actor||!resources||windows.some(w=>w.tone==='warning'||w.kind==='injuries'))return '';
 const gains=new Map();
 let elapsed=0;
 for(const action of actions){
  if(!Number.isSafeInteger(action.elapsed)||action.elapsed<0)return '';
  elapsed+=action.elapsed;
  for(const w of action.windows){
   if(w.kind!=='action'||w.tone==='warning')return '';
   for(const r of w.rows){
    if(!['Health','Stamina','Mana'].includes(r.label)||!/^\+\d+$/.test(r.value))return '';
    gains.set(r.label,(gains.get(r.label)??0)+Number(r.value));
   }
  }
 }
 if(!elapsed||!gains.size)return '';
 const age=valueOf(actor,'Age'),disciplines=[],study=[];
 for(const w of windows){
  if(!['martial','arcane','soul','runic','dimensional','transmutation','covenant','mysticism','godhood'].includes(w.kind))continue;
  // A potential or an unawakened reserve is not an active path.
  if(w.rows?.some(x=>x.value==='Unawakened / not attained')&&!w.meters?.some(m=>m.current>0))continue;
  disciplines.push(w.title);
  for(const m of w.meters??[]){
   if(!(m.maximum>0))continue;
   const name=w.kind==='martial'&&m.label.endsWith(' conditioning')?valueOf(w,'Next realm')||m.label:m.label;
   study.push(row(name,number(m.current)+' / '+number(m.maximum))+bar(m.current,m.maximum,'study'));
  }
 }
 const lines=[];
 for(const name of ['Health','Stamina','Mana']){
  const m=resources.meters?.find(x=>x.label===name),v=m?.current??valueOf(resources,name);
  if(v===undefined){if(gains.has(name))return '';continue;}
  lines.push(row(name,m?.maximum?number(v)+' / '+number(m.maximum):v,gains.has(name)?'+'+gains.get(name):'')+bar(v,m?.maximum,name.toLowerCase()));
 }
 const purse=valueOf(resources,'Coins');
 const length=[[Math.floor(elapsed/3600),'hour'],[Math.floor(elapsed%3600/60),'minute'],[elapsed%60,'second']]
  .filter(([n])=>n).map(([n,unit])=>n+' '+unit+(n===1?'':'s')).join(' ');
 return shortCard('renewal',heading,actor.title,[age!==undefined?age+' years old':'',...disciplines,condition].filter(Boolean).join(' · '),
  '<hr>'+lines.join('')+study.join('')+'<hr>'+row(period,length)+(purse!==undefined?row('Purse',purse):''),
  [scene.locationName,clock(scene.date)].filter(Boolean).join('　·　'));
}
