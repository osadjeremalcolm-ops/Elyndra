// The era is an opt-in condition of one world. The existing calendar dates
// the wave. No tick, stored energy, reroll or actor progression lives here.
import {calendarDate} from './immersion.mjs';
const era='Golden Age of Cultivation';
const day=86400;
const span=(n,d)=>Math.max(0,Math.min(1,n/d));
export const goldenPhase=y=>y<101?'The Awakening':y<251?'The Renaissance':y<316?'The Acceleration':'The Great Flourishing';

export function validateFlourishing(s){
 if(!Object.hasOwn(s,'flourishing'))return;
 const x=s.flourishing;
 if(!x||!Number.isSafeInteger(x.since)||x.since<0||x.since>s.time||x.world!=='elyndra-world'||
    s.worldScopes?.[x.world]?.kind!=='world'||!s.calendars?.common||
    calendarDate(s,'common',x.since)?.era!==era&&
     !(s.calendars.common.successions?.some(e=>e.at===x.since)&&calendarDate(s,'common',x.since-1)?.era===era)||
    Object.keys(x).some(k=>!['world','since','except'].includes(k))||
    Object.hasOwn(x,'except')&&(!Array.isArray(x.except)||new Set(x.except).size!==x.except.length||
    x.except.some(k=>typeof k!=='string'||s.worldScopes[k]?.kind!=='region'||s.worldScopes[k].parent!==x.world)))throw Error('invalid Golden Age conditions');
}
export function openFlourishing(n,request){
 if(calendarDate(n)?.era!==era||n.flourishing||!request||typeof request!=='object'||Array.isArray(request)||Object.keys(request).some(k=>k!=='except'))throw Error('invalid or repeated Golden Age opening');
 n.flourishing={world:'elyndra-world',since:n.time,...structuredClone(request)};
 validateFlourishing(n);
 return {...n.flourishing,phase:goldenPhase(calendarDate(n).year)};
}

// Date the tide in civil time. Draw, depletion and residence still settle daily.
// A local calendar succession or an explicitly independent history takes priority.
export function goldenDate(s,region,time=s.time){
 const f=s.flourishing;
 if(!f||time<f.since||s.worldScopes?.[region]?.parent!==f.world||f.except?.includes(region))return;
 const key=s.calendars?.['era-history-'+region]?'era-history-'+region:s.calendars?.['era-history-'+f.world]?'era-history-'+f.world:'common';
 const root=s.calendars?.[key];
 if(!root)return;
 const tick=time;
 const e=root.successions?.findLast(x=>x.at<=tick),c=e?{...root,...e}:root;
 if(c.era!==era)return;
 const length=c.months.reduce((n,m)=>n+m.days,0);
 const days=(c.year-316)*length+c.day+Math.floor((tick-(e?.at??0)+c.second)/day);
 return {year:316+Math.floor(days/length),days,length,midnight:day-((tick-(e?.at??0)+c.second)%day)};
}
// Stable geography, independent of surface iteration order and campaign RNG.
// A shallow, early-blooming valley need not have the greatest long-run capacity.
function variation(key){
 let n=21517;
 for(let i=0;i<key.length;i++)n=Math.imul(n^key.charCodeAt(i),16777619);
 return n>>>0;
}
export function goldenLand(s,region,location,wild,shelter,time){
 const when=goldenDate(s,region,time);
 if(!when)return;
 const {days,length}=when;
 const land=variation(region),site=variation(location);
 const established=8+land%9+site%6+(wild?4:shelter?3:0);
 const inherited=days>=0?established:Math.floor(established*span(days+315*length,315*length));
 // Years of accumulation remain. Fractures and habitats bridge the gap
 // faster than settled land, but demand and terrain damage still apply.
 const gain=12+(land>>>8)%10+(site>>>8)%6+(wild?4:0);
 const delay=(site>>>16)%89;
 const pace=length*(wild?3:5)+land%length;
 const ready=Math.floor(gain*span(days-delay,pace));
 const forming=Math.floor(gain*span(days-delay+length,pace));
 const reach=days<0?0:10+Math.floor(gain*span(days+length,2*length));
 return {supply:inherited+ready,balance:inherited+forming,reach:inherited+reach};
}
