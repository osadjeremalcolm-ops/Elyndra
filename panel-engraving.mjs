// Engraved ornaments never carry information required to read a panel.
// Only scene, book and short-card ornaments are unique to one document.
// Repeatable receipt crests stay anonymous, even when embedded together.
const flourish='<path d="M2 20H131M31 20Q65 20 76 9C98-9 117 24 87 16Q81 10 94 10M68 20C83 21 103 42 118 24Q121 21 127 20M113 16Q100 3 92 4M46 20Q65 39 77 24Q64 33 46 20Z"/><path fill="currentColor" d="M0 20L10 18L18 20L10 22ZM56 16Q60 7 70 9Q64 16 56 16M85 24Q93 36 104 33Q96 26 85 24M119 20l5-3 5 3-5 3Z"/>';
const wing='<path d="M5 31L144 46Q95 44 51 17Q78 22 108 37M104 38Q84 18 68 14C117 17 105 40 138 40M16 57Q95 64 134 45Q120 55 101 56Q80 55 60 69Q108 67 125 54M110 46Q65 37 38 42M77 53Q96 43 108 50"/><path fill="currentColor" d="M26 34Q60 34 74 30Q60 38 26 34M73 43Q45 37 19 48L56 45ZM43 61Q69 57 84 59L60 63ZM93 35L59 26L85 36M110 29Q121 38 131 35Q119 34 110 29M76 18Q49 20 33 5Q59 13 76 18"/>';
function pair(part,width,id){
 const mirror='transform="translate('+width+' 0)scale(-1 1)"';
 return id?'<g id="'+id+'">'+part+'</g><use href="#'+id+'" '+mirror+'/>':part+'<g '+mirror+'>'+part+'</g>';
}
export const ornament='<svg viewBox="0 0 300 40" class="lace" aria-hidden="true" stroke="currentColor" fill="none">'+pair(flourish,300,'ev-lace')+
 '<path d="M129 20L150 7L171 20 150 33Z" fill="#33243f"/><path d="M142 20L150 9L158 20L150 31Z" fill="#9874bc"/><path d="M147 20L150 15L153 20L150 25Z" fill="#ffe5a4"/></svg>';
const star='M0-28L4-5L19-19L5-4L27 0L5 4L19 19L4 5L0 28L-4 5L-19 19L-5 4L-27 0L-5-4L-19-19L-4-5Z';
const symbols={
 book:'<path d="M0 18Q-11 11-24 14V-12L-20-11V-16Q-8-17 0-10Q8-17 20-16V-11L24-12V14Q11 11 0 18M0-10V18M-20-12V9Q-9 7 0 15Q9 7 20 9V-12M-16-9L-5-6M-16-4L-5-1M-16 1L-5 4M16-9L5-6M16-4L5-1M16 1L5 4" fill="#392d5b" stroke="#ffe5ad" stroke-width="1.4"/><path d="M0-30L2-23L7-21L2-19L0-13L-2-19L-7-21L-2-23Z" fill="#ffdc8b"/>',
 renewal:'<path d="M-26 6H26M-17 12H17M-9 18H9M-14 6A14 14 0 0 1 14 6" stroke="#ffe199" stroke-width="2"/><path d="M0-13V-28M-9-11L-15-21M9-11L15-21M-16-5L-26-11M16-5L26-11" stroke="#fff1c1" stroke-width="2"/>',
 melody:'<g stroke="#dfcaff" stroke-width="1.5"><path d="M-29 0H-18L-12-13L-6 17L2-23L9 11L14-8L18 0H29"/><path d="M-30 0Q0 15 28-15M-30 0Q0-15 28 15" opacity=".5"/></g>',
 martial:'<path d="M0-30L5-21L3 10H-3L-5-21Z" fill="#eeac71" stroke="#fff1bf"/><path d="M0-24V6M-15 5L0 11L15 5M-14 9L0 13L14 9M0 14V25M-4 23L0 29L4 23Z" stroke="#fff1bf" stroke-width="2"/>',
 star:'<path d="'+star+'" fill="#a488da"/><path d="M0-13L6 0L0 13L-6 0Z" fill="#ffe29d"/>'
};
export function frontispiece(kind){
 return '<svg class="crest" viewBox="0 0 360 94" aria-hidden="true" fill="none" stroke="currentColor" stroke-width=".9" stroke-linejoin="round">'+pair(wing,360,kind==='martial'?null:'ev-wing')+
  '<g transform="translate(180 47)"><path d="M0-46L51 0L0 46L-51 0Z" fill="#211934"/><circle r="40" fill="#201a38"/><circle r="37" stroke-dasharray="1 3"/><circle r="33" fill="#35284d"/><path d="M-46 0h-20m112 0h20M0-46v11M0 46V35"/>'+
  (symbols[kind]??symbols.star)+'</g></svg>';
}
// Read the already released equation. Opposed checks have no public DC.
// A certainty or an unfamiliar format retains the plain authorised rows.
const equation=/^(\d+) ([+-]?\d+) = (-?\d+)(?: vs (\d+))?$/;
export function checkEquation(check){
 return check.rows?.findLast(r=>(!check.practice?.skill||r.label===check.practice.skill)&&
  typeof r.value==='string'&&equation.test(r.value));
}
export function checkFigure(check){
 const m=equation.exec(checkEquation(check)?.value);
 const outcome=check.rows?.find(r=>r.label==='Outcome')?.value;
 if(!m||+m[1]<1||+m[1]>20||typeof outcome!=='string'||!['win','loss'].includes(outcome.split(' · ')[0]))return '';
 const [,die,bonus,total,dc]=m,win=outcome.startsWith('win');
 const band=outcome.split(' · ')[1];
 const label=win&&['narrow','clear','strong','overwhelming'].includes(band)?band[0].toUpperCase()+band.slice(1)+' ':'';
 return '<div class="trial"><div class="facet"><small>Modifier</small><b>'+bonus+'</b></div>'+
  '<div class="poly"><svg viewBox="0 0 104 108" aria-hidden="true" stroke="#edd398" stroke-linejoin="round" fill="none">'+
  '<path d="M52 2L99 27V81L52 106 5 81V27Z" fill="#4b3079" stroke-width="2"/><path d="M5 27L52 2L26 31L5 81ZM99 81L78 31L52 2L99 27Z" fill="#8f61bd"/>'+
  '<path d="M5 81L26 31H78L99 81L52 94Z" fill="#34234f"/><path d="M5 81L52 106V94ZM99 81L52 94V106Z" fill="#684da2"/>'+
  '<path d="M26 31L52 10L78 31M5 27L26 31M99 27L78 31M5 81L16 74H88L99 81M16 74L52 94L88 74" stroke-width="1.25"/>'+
  '<path d="M26 31H78L88 74H16Z" fill="#261e45"/></svg><b>'+die+'</b><small>d20</small></div>'+
  '<div class="facet"><small>Total</small><b>'+total+(dc?'<em> / '+dc+'</em>':'')+'</b></div></div>'+
  '<div class="verdict'+(win?'':' loss')+'">'+label+(win?'Success':'Failure')+'</div>';
}
export const checkStyle=`
.trial{display:grid;grid-template-columns:minmax(0,1fr) 28% minmax(0,1fr);align-items:center;max-width:380px;margin:.6rem auto .75rem;text-align:center;color:#ffdfa0}
.trial .facet{display:grid;gap:4px;background:linear-gradient(90deg,transparent,#9666d327,transparent);padding:.55rem 0}
.trial small{font:600 10px/1.4 Georgia,serif;letter-spacing:.14em;text-transform:uppercase;color:#ddc5f0}
.trial b{font:normal clamp(22px,6vw,28px)/1.15 Georgia,serif;color:#ffdfa0}
.trial em{font:normal .68em Georgia,serif;color:#e2cfb6}
.trial .poly{position:relative;filter:drop-shadow(0 0 12px #a279ea52)}
.trial svg{display:block;width:100%}
.trial .poly b,.trial .poly small{position:absolute;top:0;right:0;bottom:0;left:0;display:grid;place-items:center}
.trial .poly b{font-weight:bold;font-size:clamp(19px,6.2vw,28px)}
.trial .poly small{top:48%;font-size:9px;letter-spacing:.05em;color:#ffffcc}
.verdict{text-align:center;letter-spacing:.11em;text-transform:uppercase;font:600 13px/1.5 Georgia,serif;padding:.45rem 0;margin:.35rem 0 1rem;color:#b1f2da;border-block:1px solid #80d3bf70;background:linear-gradient(90deg,transparent,#42786960,transparent)}
.verdict.loss{color:#ffc7ad;border-color:#dc865580;background:linear-gradient(90deg,transparent,#94443570,transparent)}`;
