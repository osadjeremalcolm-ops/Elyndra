// Compute at the time of the action. Old saves and fresh enrolments share the
// same native counters. Mixed families cannot multiply one another's output.
import {mcRealm} from './martial-mc01.mjs';

const tier={heavenly:1,divine:2,supreme:3};
const paths=['martial','soul','arcane','runic','dimensional','transmutation','covenant','mysticism'];
export function inheritedScale(s,a,key,c){
 if(!paths.includes(key)||c.origin!=='inherited'||c.nativeLaw!==key+'-v1')return;
 const record=s.inheritanceCatalog?.[c.id],g=tier[record?.grade];
 const m=s[key==='soul'?'souls':key]?.[a],l=s[key+'Laws']?.[m?.law];
 if(!Number.isInteger(g)||record.nativeLaw!==c.nativeLaw||record.lineage!==c.lineage||!l?.groupedAptitude||
  !Object.hasOwn(l.identity?.traits??l.traits??{},c.id))return;
 const attained=key==='martial'&&m.mc01?mcRealm(m):Math.max(0,m.proofs?.length??m.circle??m.order??0);
 const active=c.expression==='expressed',stages=m.architecture?.[c.id]??m.evolutions?.[c.id]??0;
 const evolution=active?(Array.isArray(stages)?stages.length:stages):0;
 const practicePercent=active?[0,20,32,46][g]+(g+1)*attained+evolution*(4+2*g):[0,10,18,25][g]+attained;
 const releasePercent=active?4+4*g+(g===3?2:1)*attained+(g+2)*evolution:0;
 return {attained,evolution,practicePercent,releasePercent};
}
function strongest(s,a,system,field){
 let percent=0;
 for(const c of s.actors[a]?.living?.development?.constitutions??[]){
  if(c.nativeLaw===system+'-v1')percent=Math.max(percent,inheritedScale(s,a,system,c)?.[field]??0);
 }
 return percent;
}
// Only the native gain from a paid study action, before item assistance.
// The native plan still owns elapsed time, linear repeats, payment and caps.
export function trainInherited(s,a,key,plan,remaining,field){
 if(!Number.isSafeInteger(remaining)||!Number.isSafeInteger(plan?.[field])||plan[field]<=0||remaining<=plan[field])return;
 const pct=strongest(s,a,key,'practicePercent');
 if(!pct)return;
 const gain=BigInt(plan[field]);
 plan[field]=Math.min(remaining,Number(gain+(gain*BigInt(pct)+99n)/100n));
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
 return personal*BigInt(pct)/100n;
}
