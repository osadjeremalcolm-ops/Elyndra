// Decorative miniatures for the scene frame. Only the supplied motif and
// clock alter the engraving. Landmarks, people and weather come from prose.
import {forgeVista} from './panel-forge.mjs';

const sky=`<g id="ev-pine"><path d="M0 0l-4 12 2-1-6 9 4-1-9 10 7-2-11 11 12-3-1 7H6l-1-7 12 3L6 27l7 2-9-10 4 1-6-9 2 1Z"/></g>`;
const spire=`<g id="ev-spire" stroke-linejoin="round">
<path d="M-10 0v-24l-4-3 7 1 4-13 3-16 3 16 4 13 7-1-4 3V0" fill="#302743"/>
<path d="M0-55l-3 21-4 8-7-1 4 3v24H0" fill="#191b36"/>
<path d="M-14-27Q0-21 14-27M-6-33L0-48 6-33M-11-22H11" stroke="#f7c783" stroke-width=".8" fill="none"/>
<path d="M-6-18v7m4-7v7m4-7v7m4-7v7M2-7v4" stroke="#ffc979" stroke-width="1.6"/></g>`;
const roof=`<g id="ev-roof"><path d="M-18 0v-15l-8-4q19 1 26-13 7 14 26 13l-8 4V0" fill="#231e38"/><path d="M-26-19Q0-10 26-19M-23-16H23M-16-13V0M16-13V0M-20-20Q-5-22 0-32Q5-22 20-20" fill="none" stroke="#cd905b" stroke-width="1"/>
<path d="M-11-11v7m5-7v7m12-7v7m5-7v7" stroke="#ffbe63" stroke-width="3"/></g>`;
const star=`<g id="ev-star"><path d="M0-7Q0 0 5 0 0 0 0 7 0 0-5 0 0 0 0-7" fill="#ffedb1"/></g>`;
const lamp=`<radialGradient id="ev-flare"><stop stop-color="#ffbc58" stop-opacity=".94"/><stop offset="1" stop-color="#fd5e28" stop-opacity="0"/></radialGradient><g id="ev-lamp"><circle r="23" fill="url(#ev-flare)"/><ellipse rx="6.5" ry="9" fill="#f9714c" stroke="#fca44b"/><ellipse rx="3.8" ry="8" fill="#ffc358"/><path d="M-4-9H4M-4 9H4M0 10V16M0-9V-16" stroke="#ffd587" stroke-width="1.5"/><path d="M0 14l-2 6h4Z" fill="#e1704d"/></g>`;
const use=(id,x,y,k=1)=>'<use href="#ev-'+id+'" transform="translate('+x+' '+y+')'+(k===1?'':'scale('+k+')')+'"/>';
const ridge=`<path d="M0 110L43 61 72 88 106 49 128 66 140 62 184 92 211 83 241 101 271 76 281 78 322 40 349 61 367 52 414 85 480 39V128H0" fill="#796299"/>
<path d="M85 72l21-23 22 17-22-10-9 12 4-10ZM271 76l10 2 41-38 27 21-24-14 7 18-13-15-16 18 6-11-25 25Z" fill="#f1b39c"/>
<path d="M0 58L75 83 86 76 141 101 174 95 225 114 275 93 298 95 352 64 390 88 457 55 480 69V125H0" fill="#514774"/>
<path d="M0 88l75 6 39 11 55 2 77 14 65-18 35 2 66-15 68-19v59H0" fill="#383460"/>
<path stroke="#ffd398" stroke-width=".8" opacity=".77" fill="none" d="M68 89h94l-37-3h27m118-17h53l-21-3h58M156 98h62l-26-3h11m93 0h85M175 58h38m39 31h48"/>
<path d="M179 57q4-2 9 1 3-6 9-5-6 1-8 8-4-4-10-4m-12 10q4-1 7 1 2-5 6-4-4 1-5 6-4-3-8-3" fill="#453355"/>`;
const festival=`<g opacity=".78">${use('spire',139,114,.94)}${use('spire',163,114,.58)}${use('spire',315,113,.88)}${use('spire',327,113,.65)}</g>
${use('roof',86,112,1.65)}${use('roof',119,115,1.1)}${use('roof',156,117,.74)}${use('roof',185,117,.58)}
${use('roof',296,115,.69)}${use('roof',352,115,1.4)}${use('roof',352,93,1.23)}${use('roof',352,73,1)}
${use('roof',391,113,1.08)}${use('roof',419,116,1.8)}
<path d="M110 119Q240 63 370 119V129H312Q289 101 266 128H262Q240 91 218 128H214Q191 101 168 129H110" fill="#19182f"/>
<path d="M100 119Q240 54 380 119M104 122Q240 57 376 122M102 113Q240 47 378 113M168 126Q191 99 214 126M218 126Q240 89 262 126M266 126Q289 99 312 126" fill="none" stroke="#ffe1a6" stroke-width="1.2"/>
<path d="M100 116Q240 51 380 116" stroke="#3b2336" stroke-width="6" stroke-dasharray="1.5 7" fill="none"/>
<path d="M0 1Q94 73 169 29M480-4Q425 80 362 28" fill="none" stroke="#ffc582"/>
${use('lamp',26,43,1.44)}${use('lamp',63,54,.94)}${use('lamp',96,58,.7)}${use('lamp',121,56,.56)}${use('lamp',142,49,.41)}
${use('lamp',458,53,1.44)}${use('lamp',424,65,.9)}${use('lamp',398,60,.54)}${use('lamp',378,46,.37)}`;
const pines=`<path d="M0 45Q23 55 45 108L90 113 114 127 158 131 176 139 207 147 214 164H0ZM480 61L441 91 416 100 380 129 350 126 310 146 275 154 273 164H480" fill="#11112a"/>
<g fill="#151329">${use('pine',13,51,2.35)}${use('pine',47,80,1.28)}${use('pine',71,91,1.1)}${use('pine',101,106,.63)}
${use('pine',469,43,2.89)}${use('pine',427,67,1.91)}${use('pine',401,99,1)}${use('pine',365,107,.7)}</g>
<path d="M0 104L38 122 60 120 123 136 150 139 175 148 210 151 210 164H0ZM480 101L438 112 407 132 384 129 328 149 293 152 282 164H480" fill="#131126"/>`;
function landscape(theme,night){
 const city=theme==='festival',temple=theme==='martial'||theme==='temple';
 const high=night?'#393577':'#795599',low=night?'#969edc':'#ffbc88',light=night?'#d3e4ff':'#ffedb2';
 return `<defs><radialGradient id="ev-glow" cx=".5" cy=".65" r=".7"><stop stop-color="${light}"/><stop offset=".24" stop-color="${low}"/><stop offset=".55" stop-color="${high}"/><stop offset="1" stop-color="#14112a"/></radialGradient>
 <linearGradient id="ev-fade" x2="0" y2="1"><stop stop-color="#131126"/><stop offset=".24" stop-color="#131126" stop-opacity="0"/><stop offset=".72" stop-color="#131126" stop-opacity="0"/><stop offset="1" stop-color="#131126"/></linearGradient>
 ${sky}${city?spire+roof+lamp:temple?roof:''}${star}</defs>
 <path fill="url(#ev-glow)" d="M0 0H480V164H0Z"/>
 <g stroke="${light}" stroke-width=".75" fill="none" transform="translate(240 73)">
 <circle r="43"/><circle r="46" stroke-dasharray="1 3"/><circle r="60" stroke-opacity=".65"/>
 <path d="M0-61L53 30H-53ZM0 61L-53-30H53Z" stroke-opacity=".52"/>
 <path d="M0-73V-26M-93 0H93M-65-37L65 37M-65 37L65-37"/>
 <circle r="34" fill="${light}"/><circle r="38"/>${night?'<circle cx="12" cy="-8" r="29" fill="#8c81be" stroke="none"/>':''}</g>
 <path d="M0 122H480V164H0Z" fill="#676096"/><path d="M203 124H277L254 162H228Z" fill="${low}"/>
 <path d="M76 125H210M176 136H261M196 129H279M226 130H340M201 141H270M127 132H239M253 136H395M145 147H347" stroke="${light}" stroke-width=".8"/>
 ${ridge}${city?festival:temple?use('roof',140,125,1.6)+use('roof',140,99,1.24)+use('roof',140,79,.92)+use('roof',175,127,.75):''}
 ${pines}<path d="M0 0H480V164H0Z" fill="url(#ev-fade)"/>
 ${use('star',240,16,1.65)}${use('star',178,29,.74)}${use('star',316,21)}${use('star',97,18,.64)}${use('star',398,17,.58)}
 <path d="M127 18h1m8 8h1m17-13h1m139 8h1m49-7h1m23 3h1m-94-6h1m-72 11h1m-122 4h1" stroke="#ffe6b2" stroke-width="1.5"/>`;
}
export function sceneVista(theme,hour){
 const night=Number.isInteger(hour)&&(hour<6||hour>=18);
 return '<svg class="vista" aria-hidden="true" viewBox="0 0 480 164" preserveAspectRatio="xMidYMid slice">'+
  (theme==='forge'?forgeVista():landscape(theme,night)).replace(/>\s+</g,'><')+'</svg>';
}
