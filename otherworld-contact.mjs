// An observation is an application of learned technique, not a free spell,
// spirit channel, oath, native proof or map of anyone else's memories.
import {nativeAttainments} from './ancestry-evidence.mjs';
import {otherworldOrigin} from './otherworld-origins.mjs';
import {feralRush} from './ancestral-gifts.mjs';

// Base seconds, stamina, mana, investigation, favourable delivery. An
// unfavourable delivery still has its ordinary benefit for matching the art.
const methods={
 ordinary:[120,1,0,'Watch what it returns to when the air falls still.'],
 martial:[48,4,0,'Compare where its outline shifts with where its weight settles.',
  (s,t,p)=>!!p.imbuement||t.martialUse?.application==='strike'],
 arcane:[42,1,3,'Trace the stray current that replenishes a fading outline.',
  (s,t,p)=>!p.imbuement&&!p.contact?.origin&&t.combat.kind==='strike'],
 soul:[66,0,2,'Compare the echo of its will with the movement of its shell.',
  (s,t,p)=>!p.imbuement&&['projection','split','incarnation'].includes(t.soulAccess?.form)],
 runic:[78,1,1,'Sketch the one stroke that reforms whenever the pattern shifts.',
  (s,t)=>!!s.runicSites?.[t.runicUse?.site]?.portable],
 dimensional:[36,1,3,'Sight the fixed point from two angles as the boundary moves.',
  (s,t,p)=>p.contact?.distance>2],
 transmutation:[54,2,2,'Find the first seam to knit when its substance changes shape.',
  (s,t,p)=>{const h=s.actors[p.opponent].living.health;return h.hp<h.maxHp||h.injuries.length>0;}],
 covenant:[84,0,1,'Listen for the interval between its call and an answering presence.',
  (s,t,p,plans)=>!!plans.covenant?.consumePermission],
 mysticism:[60,1,2,'Follow the returns of a sacred cadence through interruptions.',
  (s,t)=>['manifestation','incarnation','theophany'].includes(t.mysticismUse?.mode)]
};
export function otherworldPrice(path,stage,resonant=false,noStamina=false){
 if(typeof path!=='string'||!Object.hasOwn(methods,path)||!Number.isSafeInteger(stage)||(path==='ordinary'?stage!==0:stage<1))return;
 const [base,effort,mana]=methods[path];
 // Only this discipline contributes depth. Resonance means the observer
 // recognises a familiar structure, never that the subject has taken a pact.
 const saving=stage?Math.min(18,Math.floor(stage/2)*3)+(resonant?12:0):0;
 return {seconds:Math.max(24,base-saving),stamina:noStamina?0:effort,cost:mana+(noStamina?effort:0)};
}
function present(s,id){
 return s.actors[id]?.living?.health?.hp>0&&!s.lifecycles?.[id]?.death&&!s.reincarnations?.[id]&&!s.otherworld?.[id]?.released;
}
export function otherworldMethods(s,id,subject){
 if(id===subject||!present(s,id)||!present(s,subject)||s.actors[id].location!==s.actors[subject].location||
    s.actors[id].possession||feralRush(s,id))return [];
 const origin=otherworldOrigin(s,subject);
 if(!origin)return [];
 const h=s.actors[id].living.health;
 const options=[];
 for(const {path,stage} of [{path:'ordinary',stage:0},...nativeAttainments(s,id)]){
  const resonant=origin.paths.includes(path);
  const price=otherworldPrice(path,stage,resonant,h.stamina===undefined);
  if(!price||price.stamina&&h.injuries.some(i=>i.blocks?.includes('exertion')))continue;
  options.push({path,stage,resonant,description:methods[path][3],...price});
 }
 return options;
}

// Use the priced delivery only after the native, reach and contact checks.
// Narrow the target's opposed DC once. This cannot multiply an imbuement,
// lower the action's own DC or increase damage, penetration or reach.
export function applyOtherworldAim(s,id,t,seconds,p,plans){
 if(!s.otherworld||!['strike','area'].includes(p.kind)||s.actors[id].possession||feralRush(s,id))return;
 const path=p.offense?.system??'ordinary';
 if(!Object.hasOwn(methods,path)||path==='ordinary'&&
   (t.combat.damageKind!=='kinetic'||t.combat.scaling||t.combat.naturalForm))return;
 let changed=false;
 for(const impact of p.impacts??[p]){
  const b=impact.opponent,record=s.otherworld[b],opening=record?.openings?.[id];
  if(!opening||opening.path!==path||record.released||opening.until<=s.time+seconds||
     !Number.isSafeInteger(opening.until)||!Number.isSafeInteger(opening.revision)||opening.revision<1||opening.revision>s.revision)continue;
  if(path!=='ordinary'&&!nativeAttainments(s,id).some(x=>x.path===path&&x.stage>0))continue;
  const origin=otherworldOrigin(s,b);
  if(!origin)continue;
  const favourable=methods[path][4]?.(s,t,impact,plans);
  const bonus=Math.min(impact.dc-1,1+Number(origin.paths.includes(path))+Number(!!favourable));
  if(bonus>0){
   impact.anchorAim={path,bonus};
   impact.dc-=bonus;
   changed=true;
  }
 }
 // A shared area roll still faces each other recipient's original DC.
 if(changed&&p.kind==='area')p.dc=Math.min(...p.impacts.map(hit=>hit.dc));
}
