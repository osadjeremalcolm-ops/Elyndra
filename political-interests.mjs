// Evidence available to one participant at the place affected. The caller
// owns temperament, political memory, consent and the final choice.
import {present} from './family-support.mjs';
import {jurisdictionAt} from './political-geography.mjs';
import {annihilatedLocation,regionAt} from './world-scope.mjs';
import {territorialConditions} from './territorial-conditions.mjs';
import {defenceCover} from './defence-pressure.mjs';
import {fieldEffects} from './military-native.mjs';
import {nativeAchievement} from './military-strategy.mjs';
import {sponsorshipView} from './academy-sponsorship.mjs';
import {culturalRecord} from './cultural-life.mjs';

const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const connected=(entity,a,b)=>entity?.links?.some(l=>l.kind==='entity'&&(l.id===a||l.id===b));
const orders=new Set(['church','religious-order','temple']);
function warned(s,id,loc,known){
 return Object.entries(s.creatureTerritories??{}).some(([holder,t])=>{
  const a=s.actors[holder];
  return holder!==id&&!t.peaceful&&t.location===loc&&known.has(t.warning)&&
   a?.location===loc&&a.living?.health.hp>0&&!s.lifecycles?.[holder]?.death;
 });
}

function observed(s,id,loc,known){
 const {guarded,unstable,damaged,watch}=territorialConditions(s,loc,id);
 return {guarded:guarded&&warned(s,id,loc,known),unstable,damaged,watch};
}
export function knownLocalDanger(s,id){
 const a=s.actors?.[id];
 if(!a||!present(s,id))return false;
 const risk=observed(s,id,a.location,new Set(a.knowledge));
 return risk.guarded||risk.unstable||risk.damaged;
}

// A disclosed, successful protection of a local formation is evidence.
// No inspection of the proposed patron's reserves, ranks or remote units.
function protectedHere(s,id,loc,patron,known){
 for(const key of known){
  const f=s.world?.facts?.[key];
  if(!f?.nativeAchievement)continue;
  const r=s.history?.[f.nativeAchievement.receipt]?.result?.combat;
  if(r?.mode==='protect'&&s.targets[r.targetId]?.location===loc&&nativeAchievement(s,f)?.beneficiary===patron)return true;
 }
 for(const u of Object.values(s.militaryUnits??{})){
  if(u.location!==loc||u.org!==patron||!u.active||u.custody||!u.nativeWard)continue;
  for(const ward of fieldEffects(s,u,'protect')){
   const t=s.targets[ward.target];
   if(!t.secret&&!t.combat?.independent&&(u.commander===id||t.context?.actorId===id))return true;
  }
 }
 return false;
}

function ties(s,id,loc,province,patron,seat,known,add){
 const region=regionAt(s,loc),shared=region&&region===regionAt(s,seat);
 let custom=false,academy=0,temple=0;
 const linked=k=>k===patron||connected(s.world?.entities?.[k],patron,seat);
 for(const key of known){
  const f=s.world?.facts?.[key],k=f?.entityId,e=s.world?.entities?.[k];
  if(!e)continue;
  if(shared&&k===region&&f.kind==='fact'&&culturalRecord(key))custom=true;
  if(!linked(k))continue;
  const member=own(s.organisations?.[k]?.members,id);
  // A known school or observance connecting both settlements is a point
  // of contact. It never supplies membership, enrolment or belief.
  if(!member&&k!==loc&&!connected(e,loc,province.seat))continue;
  if(e.kind==='academy')academy=Math.max(academy,member?6:2);
  if(orders.has(e.kind))temple=Math.max(temple,member?6:2);
 }
 // A temple may be staffed by a secular organisation. Its own
 // authorised site and a participant's knowledge establish the link.
 for(const [site,t] of Object.entries(s.mysticismTemples??{})){
  if(!own(s.organisations?.[t.organisation]?.members,id))continue;
  const sacred=s.mysticismSites?.[site];
  if(sacred&&known.has(sacred.fact)&&(sacred.location===seat||linked(t.organisation)))temple=6;
 }
 if(custom)add(4,'A familiar regional custom links the two communities.');
 const grants=sponsorshipView(s,id).sponsorships??[];
 const student=grants.some(g=>g.student===id&&g.status==='active'&&(g.sponsor===patron||linked(g.academy)));
 if(student)add(8,'An accepted study grant connects the student to this patron.');
 else if(academy)add(academy,academy===6?'The participant’s academy has ties to this patron.':'A familiar school connects both settlements.');
 const deity=s.patronageFaith?.[id],p=s.patronages?.[deity];
 if(p?.status==='recognised'&&known.has(p.fact)&&s.actors[deity]?.living?.health.hp>0&&
   !s.lifecycles?.[deity]?.death&&(p.location===seat||linked(p.organisation)))
  add(7,'The participant’s professed faith has a recognised tie to this patron.');
 else if(temple)add(temple,temple===6?'The participant’s institution has a religious connection to this patron.':'A familiar observance connects both settlements.');
}

// Positive values favour seeking this patron's help. Repeated records of
// the same institution, danger or ward do not multiply the influence.
export function localInterests(s,id,province,patron){
 const a=s.actors?.[id],loc=a?.location,p=s.politicalGeography?.provinces?.[province];
 const cap=s.politicalGeography?.provinces?.[s.diplomacy?.capitals?.[patron]];
 if(!a||!p?.locations?.includes(loc)||!cap||cap.sovereign!==patron||!present(s,id)||annihilatedLocation(s,loc))
  return {score:0,reasons:[]};
 const known=new Set(a.knowledge),j=jurisdictionAt(s,loc),c=s.civilianSettlements?.[j.district];
 const risk=observed(s,id,loc,known),reasons=[];
 let score=0;
 const add=(weight,text)=>{score+=weight;reasons.push(text);};
 if(j.occupied&&j.controller===patron){
  add(-16,'The proposed patron holds this district by force.');
 }else{
  if(j.occupied)add(7,'The district is under occupation.');
  if(c){
   const hungry=c.shortageDays>0||c.development?.hunger>0;
   if(hungry)add(8,'Local households face a food shortage.');
   if(c.displaced)add(6,'Displaced residents need shelter.');
   if(c.stability<50||c.infrastructure<50||c.development?.prosperity<45)
    add(5,'The settlement is under strain.');
   else if(!hungry&&!c.displaced&&c.stability>=60&&c.development?.prosperity>=75)
    add(-6,'The settlement is flourishing under its current arrangements.');
  }
  if(risk.unstable)add(6,'A known local rift is unstable or closing soon.');
  if(risk.guarded)add(5,'A known territorial warning restricts local work.');
  if(risk.damaged)add(4,'Damage to the surrounding land threatens livelihoods.');
  if(risk.watch||c&&defenceCover(s,j.district)>0)add(-4,'A local watch is already on duty.');
  if(protectedHere(s,id,loc,patron,known))add(8,'The patron’s forces have demonstrated a protective ward here.');
 }
 ties(s,id,loc,p,patron,cap.seat,known,add);
 return {score:Math.max(-30,Math.min(30,score)),reasons};
}
