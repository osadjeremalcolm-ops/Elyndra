// Compute at the time of the action. Old saves and fresh enrolments share the
// same native counters. Mixed families cannot multiply one another's output.
import {mcRealm} from './martial-mc01.mjs';

// Tenths of one percentage point. Within each row the first three pairs
// are base and growth per native attainment for dormant preparation,
// expressed preparation and expressed personal output. The final pair
// is the increment per earned evolution (preparation, output).
const rates={
 common:     [ 10, 2, 20, 4, 10, 1,  0, 0],
 uncommon:   [ 20, 3, 40, 6, 20, 2,  0, 0],
 rare:       [ 40, 5, 80,10, 30, 4,  0, 0],
 exceptional:[ 60, 7,120,13, 40, 6,  0, 0],
 legendary:  [ 80, 9,160,16, 60, 8, 40,20],
 heavenly:   [100,10,200,20, 80,10, 60,30],
 divine:     [180,10,320,30,120,10, 80,40],
 supreme:    [250,10,460,40,160,20,100,50]
};
const paths=['martial','soul','arcane','runic','dimensional','transmutation','covenant','mysticism'];
export function inheritedScale(s,a,key,c){
 if(!paths.includes(key)||c.origin!=='inherited'||c.nativeLaw!==key+'-v1')return;
 const record=s.inheritanceCatalog?.[c.id];
 const m=s[key==='soul'?'souls':key]?.[a],l=s[key+'Laws']?.[m?.law];
 if(!record||!Object.hasOwn(rates,record.grade)||record.nativeLaw!==c.nativeLaw||record.lineage!==c.lineage||!l?.groupedAptitude||
  !Object.hasOwn(l.identity?.traits??l.traits??{},c.id))return;
 const attained=key==='martial'&&m.mc01?mcRealm(m):Math.max(0,m.proofs?.length??m.circle??m.order??0);
 const active=c.expression==='expressed',stages=m.architecture?.[c.id]??m.evolutions?.[c.id]??0;
 const evolution=active?(Array.isArray(stages)?stages.length:stages):0;
 const [d,dr,p,pr,r,rr,ep,er]=rates[record.grade];
 const practicePercent=(active?p+pr*attained+ep*evolution:d+dr*attained)/10;
 const releasePercent=active?(r+rr*attained+er*evolution)/10:0;
 return {attained,evolution,practicePercent,releasePercent};
}
// Only magnify a numeric response already unlocked by the native family.
// A check for expression, tier, proof or access must use the original value.
export function responseGrowth(s,a,key,c){
 if(c.expression!=='expressed')return 0;
 const rank=inheritedScale(s,a,key,c)?.attained??0;
 return Math.floor(rank/6);
}
function strongest(s,a,system,field){
 let percent=0;
 for(const c of s.actors[a]?.living?.development?.constitutions??[]){
  if(c.nativeLaw===system+'-v1')percent=Math.max(percent,inheritedScale(s,a,system,c)?.[field]??0);
 }
 return BigInt(Math.round(percent*10));
}
// Only the native gain from a paid study action, before item assistance.
// The native plan still owns elapsed time, linear repeats, payment and caps.
export function trainInherited(s,a,key,plan,remaining,field){
 if(!Number.isSafeInteger(remaining)||!Number.isSafeInteger(plan?.[field])||plan[field]<=0||remaining<=plan[field])return;
 const pct=strongest(s,a,key,'practicePercent');
 if(!pct)return;
 const gain=BigInt(plan[field]);
 plan[field]=Math.min(remaining,Number(gain+(gain*pct+999n)/1000n));
}
export function inheritedRelease(s,a,key,personal,t,plans){
 if(!personal||!paths.includes(key)||s.embodiedAscension!==true||t.combat?.scaling!=='native')return 0n;
 // Exclude borrowed blessings, third-party conduits and ownerless equipment.
 if(key==='mysticism'&&((plans.mysticism?.source??a)!==a||!['manifestation','incarnation'].includes(t.mysticismUse?.mode)))return 0n;
 if(key==='runic'){
  const use=plans.runicUse,sites=[t.runicUse?.site,...(use?.costs??[]).map(x=>x.site)];
  if(use?.donor)sites.push(use.donor);
  if(use?.latticeSupply)sites.push(use.latticeSupply.site);
  if(sites.some(id=>s.runicArtifacts?.[id]?.creator!==a))return 0n;
 }
 const pct=strongest(s,a,key,'releasePercent');
 return personal*pct/1000n;
}
