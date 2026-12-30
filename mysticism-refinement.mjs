import {recovered} from './resource-yield.mjs';
import {innateMystic} from './mysticism-identity.mjs';
// Divine Mysticism refinement: sacred charge is personal; divine assent and shared fields remain independently owned.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const grades={F:[100,0,0],E:[110,0,3],D:[125,1,5],C:[145,1,8],B:[170,2,12],A:[200,2,16],S:[250,3,20],SS:[300,4,25]};
const aptitude=(s,a,k)=>s.actors[a]?.living?.development?.potential?.find(g=>g.disciplines.includes('mysticism-'+k))?.profile??s.actors[a]?.living?.development?.potential?.find(g=>g.disciplines.includes('mysticism'))?.profile;
const profile=(s,a,k)=>grades[aptitude(s,a,k)]??grades.F;
const rank=m=>m.proofs.length;
export const sacredBand=r=>r<5?1:r<9?2:r<13?3:r<17?5:8;
// Earned sacred vessel and consecrations are permanent bodily development.
// Communion alone does not create charge or a divine grant.
const sacredBody=[2,5,12,28,60,128,224,384,640,1024,1536,2176,2944,3840,4864,6144,7680,9472];
const sacredFlow=[1,2,3,4,6,9,12,16,20,26,32,40,50,60,72,84,100,120];
export function mysticismBodyScale(s,l,m){return s?.embodiedAscension===true&&l?.refinementLaw&&m?.patron&&rank(m)>0?sacredBody[rank(m)-1]??null:null;}
export function mysticismAscension(s,l,m){return mysticismBodyScale(s,l,m)!==null?sacredFlow[rank(m)-1]??1:1;}
export function withMysticismRefinement(l){if(l.maxConsecration!==18||!l.identity||own(l,'refinementLaw'))throw Error('Mysticism refinement requires a fresh complete identity law');return {...structuredClone(l),refinementLaw:{version:1}};}
export function validMysticismRefinement(l){return !own(l,'refinementLaw')||l.maxConsecration===18&&!!l.identity&&!!l.refinementLaw&&typeof l.refinementLaw==='object'&&!Array.isArray(l.refinementLaw)&&Object.keys(l.refinementLaw).length===1&&l.refinementLaw.version===1;}
export function sacredCapacity(s,a,l,m,base){return rank(m)<2?0:l.refinementLaw?Math.floor(base*sacredBand(rank(m))*profile(s,a,'vessel')[0]/100)*mysticismAscension(s,l,m):base;}
export function ritePreparation(s,a,l,m,base,capacity){
 if(!l.refinementLaw)return base;
 const n=Math.floor(base*Math.max(1,Math.ceil(sacredBand(rank(m))/2))*Math.floor(Math.sqrt(mysticismAscension(s,l,m)))*profile(s,a,'liturgy')[0]/100);
 // A formed, evolved congenital reliquary conducts more personal charge
 // per paid rite. This never amplifies liturgy study, blessings or grants.
 const evolution=rank(m)>=2&&l.liturgyRequirements?.[0]>=3600&&innateMystic(s,a,l,'heart-of-the-living-reliquary','vessel')?(m.evolutions?.['heart-of-the-living-reliquary']??0):0;
 const prepared=recovered(s,a,'mysticism',l,Math.floor(n*(2+evolution)/2));
 return rank(m)>=9?Math.min(prepared,Math.max(1,Math.floor(capacity/6))):prepared;
}
// Each finite grant has exactly one owner and one counter. A higher rank raises
// the ceiling for subsequent approved grants, never replenishes an active grant.
// A newly approved mature domain supports more sustained contacts. Existing
// grants are not refilled; the ceiling is used only when a rite is established.
export function sacredDomainGrantFactor(s,l,m){return 1+Math.ceil(Math.max(0,mysticismAscension(s,l,m)-84)/18);}
export function sacredMercyThroughput(s,l,m){return 1+Math.floor(Math.max(0,mysticismAscension(s,l,m)-60)**2/96);}
function ordinaryUses(m,kind,base){
 const threshold={manifestation:6,sanctification:8,domain:10,incarnation:14}[kind];
 return base+Math.floor(Math.max(0,rank(m)-threshold)/3);
}
export function sacredUses(s,a,l,m,kind,base,inherited=0){
 if(!l.refinementLaw)return base+inherited;
 const family=['manifestation','incarnation'].includes(kind)?'manifestation':'sanctuary';
 const uses=ordinaryUses(m,kind,base)+inherited+profile(s,a,family)[1];
 return kind==='domain'?uses*sacredDomainGrantFactor(s,l,m):uses;
}
// Prepay the ordinary finite grant at formation. Inherited and aptitude
// contacts remain benefits. Approval, individual uses, and any separate
// discharge are still checked and consumed by their respective owners.
export function sacredFormationCost(s,l,m,k,base,votive){
 if(!m||!l?.refinementLaw||s.embodiedAscension!==true||!(l.liturgyRequirements?.[0]>=3600))return base;
 if(k==='consecrate-votive'&&votive){
  // Ward and rescue share the same paid capacity, even on a mixed design.
  return Math.max(base,Math.ceil(votive.capacity/6)+4*(votive.applications?.length??0));
 }
 let uses,weight=base;
 if(k==='manifest')uses=ordinaryUses(m,'manifestation',l.middle.manifestUses);
 else if(k==='sanctify')uses=ordinaryUses(m,'sanctification',l.middle.sanctifyUses);
 else if(k==='incarnate')uses=ordinaryUses(m,'incarnation',l.apex.incarnationUses);
 else if(k==='establish-domain'){
  uses=ordinaryUses(m,'domain',l.advanced.domainUses)*sacredDomainGrantFactor(s,l,m);
  // The existing domain price already covers its own mercy throughput.
  weight=16;
 }else return base;
 return Math.max(base,Math.ceil(mysticismAscension(s,l,m)*weight*uses/16));
}
export function repeatedRiteCost(s,a,l,m,k,n){if(!m)return n;const d={manifest:[6,'manifestation'],sanctify:[8,'sanctuary'],incarnate:[14,'manifestation']}[k];if(!d||rank(m)<d[0])return n;
 const id=d[1]==='manifestation'?'seraphic-incarnation-bloodline':'crown-of-the-boundless-sanctuary';
 const innate=innateMystic(s,a,l,id,d[1]);
 const stage=l.liturgyRequirements?.[0]>=3600?(m.evolutions?.[id]??0):0;
 const discount=Math.max(l?.refinementLaw?profile(s,a,d[1])[2]:0,innate?Math.min(65,40+10*stage):0);
 return Math.max(1,Math.ceil(n*(100-discount)/100));}
// First miracle/ministry proof, structural injury restoration, and service fees remain native.
export function mercyYield(s,a,l,m,base,minimum){return l.refinementLaw&&rank(m)>=minimum?Math.floor(base*Math.max(1,Math.ceil(sacredBand(rank(m))/2))*mysticismAscension(s,l,m)*profile(s,a,'mercy')[0]/100)*sacredMercyThroughput(s,l,m):base;}
export function sacredRefinementView(s,a,l,m){return l.refinementLaw?{enduranceRefinement:{band:sacredBand(rank(m)),...(s.embodiedAscension===true?{attainedSacredFactor:mysticismAscension(s,l,m)}:{}),...(m.assessed?{vesselPotentialPercent:profile(s,a,'vessel')[0],liturgyPotentialPercent:profile(s,a,'liturgy')[0],mercyPotentialPercent:profile(s,a,'mercy')[0],manifestationAdditionalUses:profile(s,a,'manifestation')[1],sanctuaryAdditionalUses:profile(s,a,'sanctuary')[1]}:{})}}:{};}
