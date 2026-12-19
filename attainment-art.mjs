// Rank names remain owned by their native laws. The ordinal here selects
// artwork only. It is never a power comparison, a cost or a prerequisite.
import {realms} from './martial-mc01.mjs';
import {circles} from './arcane.mjs';
import {orderNames} from './runic.mjs';
import {transformations} from './soul.mjs';
import {attainments} from './dimensional.mjs';
import {genesisStages} from './transmutation.mjs';
import {covenantGrades} from './covenant.mjs';
import {mysticismNames} from './mysticism.mjs';
import {divineRanks} from './godhood.mjs';

export const paths=[
 ['martial','Martial','Realm',realms,'#E4AD77','Follow the body from the first tempered outline through its branching meridians to the outer rays of intent.'],
 ['arcane','Arcane','Circle',circles,'#BFA1F4','A spark lights the centre. Mana circuits, formulae and intersecting orbits gather around it.'],
 ['runic','Runic','Order',orderNames,'#8DD4E8','The root glyph branches through engraved terminals into an interconnected lattice.'],
 ['soul','Soul','Transformation',transformations,'#D3B2EE','The flame gathers around a core. Its inner palace shelters it as echoes reach beyond the enclosure.'],
 ['dimensional','Dimensional','Attainment',attainments,'#90A9F5','Spatial axes acquire anchors, folds and nested boundaries within the world frame.'],
 ['transmutation','Living Transmutation','Stage',genesisStages,'#9AD7A6','Paired living strands carry cellular bridges into branching tissues and living architecture.'],
 ['covenant','Spirit Covenant','Grade',covenantGrades,'#90D6C7','Two independent loops meet at a shared nexus. Each spirit retains its own will.'],
 ['mysticism','Mysticism','Consecration',mysticismNames,'#EDE0B4','A patron star illuminates the sacred vessel. Consecrated arches frame the wings of incarnation.'],
 ['godhood','Godhood','Divine rank',divineRanks,'#F3CA73','A divine spark rises above the foundation of a domain. The crown and firmament belong to the divine order.']
];

// Fixed geometry only. No character names or authored strings enter SVG.
export function insignia(kind,index){
 const path=paths.find(([key])=>key===kind);
 if(!Number.isInteger(index)||!path?.[3][index])return '';
 const n=index+1;
 const line=d=>`<path d="${d}"/>`;
 const ring=(r,x=0,y=0)=>`<circle cx="${x}" cy="${y}" r="${r}"/>`;
 const orbit=(w,h,a)=>`<ellipse rx="${w}" ry="${h}" transform="rotate(${a})"/>`;
 const repeat=(k,f)=>Array.from({length:k},(_,i)=>f(i)).join('');
 const rotate=(k,g,a=0)=>repeat(k,i=>`<g transform="rotate(${a+360*i/k})">${g}</g>`);
 const mirror=d=>line(d)+`<g transform="scale(-1 1)">${line(d)}</g>`;
 const polygon=(k,r,a=0)=>line('M'+Array.from({length:k},(_,i)=>{
  const b=(a+360*i/k)*Math.PI/180;
  return (r*Math.sin(b)).toFixed(1)+' '+(-r*Math.cos(b)).toFixed(1);
 }).join('L')+'Z');
 const spark=line('M0 -16L4 -4 15 0 4 4 0 16 -4 4 -15 0 -4 -4Z');
 let g='';
 switch(kind){
  case 'martial': {
   const body=mirror('M0 -32Q14 -33 22 -24L33 7 29 10 16 -11 12 10 14 32 20 58H12L0 18');
   g=body+ring(9,0,-44);
   const layers=[
    mirror('M3 -26L16 -23 10 -11 2 -14'),mirror('M7 14L9 32 15 53M16 -20L28 5'),
    line('M0 -31V17'),mirror('M3 -10Q15 -8 7 -1L3 0Z'),ring(5,0,5),
    mirror('M0 -18L10 -22 19 -20 28 4'),mirror('M0 5L8 16 7 32 15 47'),
    mirror('M0 -5L10 1 2 12M0 -20L9 -12'),ring(3,0,-19),ring(9,0,5),
    ring(3,0,-44),ring(2,0,5),mirror('M10 -34L26 -26 39 10 32 17'),
    mirror('M18 8L20 35 26 61H8'),mirror('M39 -9L54 -22 45 0 57 9 39 18'),
    mirror('M12 -45L30 -56 21 -37'),ring(20,0,-44),orbit(58,72,0),
    mirror('M-4 -63L0 -72 4 -63M42 -41L53 -49 49 -34'),orbit(68,32,0),
    polygon(6,77),orbit(73,46,37),orbit(73,46,-37)
   ];
   g+=layers.slice(0,index).join('');break;
  }
  case 'arcane':
   g=spark+(index?ring(20)+repeat(Math.min(5,Math.ceil(index/4)),i=>ring(30+i*10)):'');
   if(index)g+=polygon(3+index%5,30+2*index,index*11);
   if(index>=5)g+=polygon(3+index%4,36+index,-index*7)+rotate(4,ring(3,0,-30),9*index);
   if(index>=12)g+=orbit(76,26,8*index)+orbit(76,26,-8*index);
   break;
  case 'runic':
   g=polygon(6,28)+line('M-10 12V-13L11 0 -10 3M0 15L12 5');
   g+=rotate(6,line('M0 -28V-'+(32+n*2))+(n>1?ring(3,0,-32-n*2):''));
   if(n>=3)g+=polygon(6,35+n*2,30);
   if(n>=5)g+=polygon(4,48,n*5)+polygon(4,48,-n*5);
   if(n>=8)g+=rotate(6,line('M0 -52L21 -60 32 -50')+ring(4,21,-60));
   if(n>=11)g+=rotate(3,line('M0 -68L58 34H-58Z'),n*2)+polygon(6,75);
   break;
  case 'soul':
   g=line('M0 44C-43 32 -33 -4 -17 -20Q-20 1 -9 -1Q7 -17 0 -50C42 -9 43 29 0 44Z');
   if(n>=2)g+=mirror('M0 32Q-24 16 0 -'+(n*2));
   if(n>=5)g+=ring(n-1,0,12);
   if(n>=7)g+=line('M-39 46V-16L0 -59 39 -16V46Z');
   if(n>=9)g+=rotate(2+Math.floor(n/3),line('M0 -39Q-28 -55 0 -72Q28 -55 0 -39Z'),n*7);
   if(n>=12)g+=orbit(75,52,35)+orbit(75,52,-35);
   break;
  case 'dimensional':
   g=rotate(3,line('M0 0V-'+(33+2*n)),180);
   if(n>=2)g+=rotate(3,line('M0 0V-'+(33+2*n)));
   if(n>=3)g+=rotate(6,ring(4,0,-33-2*n))+polygon(6,33+2*n);
   if(n>=4)g+=rotate(3,line('M0 -30L26 -15V15L0 0Z'));
   if(n>=8)g+=polygon(6,12+n,30)+polygon(6,20,0);
   if(n>=13)g+=polygon(4,73,45)+orbit(77,27,3*n)+orbit(77,27,-3*n);
   break;
  case 'transmutation':
   g=mirror('M0 -61C-65 -21 65 21 0 61');
   g+=repeat(Math.min(n,11),i=>{const y=10*i-50,w=Math.round(20*Math.sin(y*Math.PI/61));return line('M'+(-w)+' '+y+'H'+w);});
   if(n>=4)g+=mirror('M0 0Q34 4 44 -'+(n+17)+'Q13 -40 0 0Z');
   if(n>=7)g+=mirror('M12 23Q43 10 49 43Q25 51 12 23ZM14 24L42 40M14 -18L38 -28');
   if(n>=11)g+=mirror('M0 67Q82 32 59 -22L43 -45Q26 -66 0 -67');
   if(n>=13)g+=rotate(3,line('M0 -66Q-29 -76 -51 -38L-39 -28'),3*n);
   break;
  case 'covenant':
   g=mirror('M-1 -16C-70 -92 -70 92 -1 16L12 0Z');
   if(n>=2)g+=ring(4+n);
   if(n>=4)g+=mirror('M0 0L30 -18V18ZM30 -18L46 0 30 18')+ring(4,30,0)+ring(4,-30,0);
   if(n>=7)g+=orbit(58,34,15)+orbit(58,34,-15);
   if(n>=11)g+=rotate(6,ring(5,0,-58)+line('M0 -53L23 -34 -23 -34Z'));
   if(n>=13)g+=ring(70)+polygon(6,76,30);
   break;
  case 'mysticism':
   g=`<g transform="translate(0 -30)">${spark}</g>`+mirror('M0 16Q16 16 22 -5L0 1M0 16V34L16 37H0');
   if(n>=2)g+=mirror('M-9 45H-'+(24+n)+'V-8Q-'+(24+n)+' -36 0 -'+(47+n));
   if(n>=3)g+=polygon(3+n%4,20+n,180);
   if(n>=10)g+=orbit(54,65,0);
   if(n>=14)g+=mirror('M26 15Q65 2 69 -27Q75 16 39 37M43 20L64 0');
   if(n>=15)g+=ring(75)+line('M-47 52H47');
   if(n>=17)g+=rotate(8,line('M-7 -67L0 -80 7 -67'));
   break;
  case 'godhood':
   g=spark+rotate(4,line('M8 -8L15 -15'))+line('M-22 11Q0 27 22 11');
   if(n>=2)g+=ring(32+n*2);
   if(n>=3)g+=line('M-34 -40L-16 -24 0 -51 16 -24 34 -40 22 -13H-22Z');
   if(n>=4)g+=line('M-32 32L0 19 32 32 0 45ZM-32 32V39L0 52 32 39V32');
   if(n>=5)g+=mirror('M24 -10L50 0 25 13M27 -4L36 0 27 4');
   if(n>=8)g+=rotate(6,ring(3,0,-63)+line('M0 -60L26 -44 51 -30'),n*3);
   if(n>=12)g+=polygon(6,73)+ring(77);
   if(n>=15)g+=rotate(6,line('M-14 -56L0 -78 14 -56Z'),30);
   break;
 }
 return `<svg class="attainment" viewBox="0 0 200 200" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><g transform="translate(100 100)" stroke="#B49A60" fill="none"><circle r="94" fill="#1B172D"/><circle r="89" stroke-dasharray="3 4"/>${rotate(4,line('M0 -97L4 -91 0 -85 -4 -91Z'))}<g stroke="${path[4]}" stroke-width="1.85" stroke-linejoin="round" stroke-linecap="round">${g}</g></g></svg>`;
}

export function attainedInsignia(record){
 const path=paths.find(([key])=>key===record.kind);
 if(!path)return '';
 const name=record.rows?.find(x=>x.label===path[2])?.value;
 return insignia(record.kind,path[3].indexOf(name));
}
