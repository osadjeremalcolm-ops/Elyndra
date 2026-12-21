// A reactive response only uses an established design. Its owner still
// prepares and pays through the same native action as an authored release.
import {prepareDimensional,spatialManifestationPresence} from './dimensional.mjs';
import {priceCombatDischarge} from './combat-discharge.mjs';
import {tempoProfile} from './combat-timing.mjs';
import {chorusRoutes} from './soul-manifestation.mjs';

export function disclosedChorus(s,a,t,awareness){
 const r=t.soulAccess;
 if(!r?.chorus||t.combat?.kind!=='strike')return true;
 const d=s.souls?.[a]?.manifestations,c=d?.chorus;
 if(c?.id!==r.chorus)return true;
 const method=r.chorusApplication?d.personalChoruses[c.id].applications?.[r.chorusApplication]:null;
 return chorusRoutes(c,t.combat.opponent,method).every(id=>awareness.threats.has(id));
}

export function personalPreparation(s,a,t,observed){
 const p=t.soul??t.dimensional,n=s.actors[a].agency;
 if(!p||!observed.threats.size||s.embodiedAscension!==true||n.militaryStrategy||n.goals.some(g=>!g.done&&s.targets[g.targetId]?.combat))return null;
 if(Object.keys(t).some(k=>!['location','progress',t.soul?'soul':'dimensional'].includes(k)))return null;
 const offensive=n.personality.ambition>n.personality.caution;
 if(p.kind==='manifest-spatial-mark'&&offensive){
  const m=s.dimensional?.[a];
  if(m?.law===p.law&&p.expression.owner===a&&m.personalMarks?.[p.expression.id]&&!spatialManifestationPresence(s,a))return 'cultivate-dimensional';
 }
 const m=s.souls?.[a],d=m?.manifestations;
 if(!d||p.law!==m.law)return null;
 if(p.kind==='manifest-soul-chorus'&&offensive&&p.expression.owner===a&&d.personalChoruses?.[p.expression.id])return 'cultivate-soul';
 if(['manifest-soul-vessel','restore-soul-vessel'].includes(p.kind)){
  const prior=d.personalVessels?.[p.subject];
  if(prior&&(p.expression?.mode!=='embodied'||prior.embodied)&&[...observed.threats.values()].some(x=>x.kind==='spiritual'))return 'cultivate-soul';
 }
 return null;
}

export function personalPreparationScore(s,a,t,p,awareness){
 if(!personalPreparation(s,a,t,awareness))return null;
 const {ambition,diligence,caution}=s.actors[a].agency.personality;
 const h=s.actors[a].living.health,injury=Math.floor(50*(h.maxHp-h.hp)/h.maxHp);
 const restoring=p.soul?.restoration;
 if(restoring)return 50+Math.floor(caution/2)+Math.min(restoring.amount,100-s.souls[a].consciousness);
 return 36+Math.floor((p.soul?.vesselWork?caution:ambition)/2)+Math.floor(diligence/5)-injury;
}

// Would funding the new reference leave room to use it? Ask the native
// owners about a single ordinary release. The projection holds only the
// practitioner's prospective state, with no roll, target or opponent read.
export function fundedPersonalPreparation(s,a,t,p,{prepareSoulAccess,vesselRestorationSU}){
 if(!p.dimensional?.spatialMark&&!p.soul?.vesselWork&&p.soul?.p?.kind!=='manifest-soul-chorus')return true;
 const time=s.time+p.action.seconds,location=t.location;
 const combat={kind:'strike',scaling:'native',tempo:'quick'};
 if(p.dimensional?.spatialMark){
  const x=p.dimensional,m=s.dimensional[a];
  if(!s.actors[a].mana)return false;
  const projected={...s,time,dimensional:{...s.dimensional,[a]:{...m,sru:m.sru-x.sru,strain:m.strain+x.strain,[x.spatialMarkSlot]:x.spatialMark}}};
  const target={location,combat,context:{cost:1,seconds:3,dc:1},dimensionalUse:{law:m.law,application:'weave',anchor:x.spatialMark.anchor}};
  const dimensional=prepareDimensional(projected,{actorId:a},target);
  return dimensional.presence?.foundation===x.spatialMark.id&&!priceCombatDischarge(projected,a,target,{kind:'strike',offense:{system:'dimensional'}},{dimensional}).reason;
 }
 const m=s.souls[a],su=m.su-p.soul.p.su;
 if(p.soul.vesselWork){
  // A vessel stores the user's own current integrity. Never commission a
  // duplicate imprint while an earlier one can still restore that loss.
  if(!p.soul.vesselWork.forming)return true;
  if(['vessel','parallelVessel'].some(k=>{const v=m.manifestations[k];return v?.remaining&&v.until>time&&(v.embodied||v.location===location);}))return false;
  return su>=vesselRestorationSU(s.targets[t.soul.subject+'-prove'].soulAccess);
 }
 const d=m.manifestations,chorus={id:t.soul.expression.id,location,until:d.domain.until,links:[]};
 const projected={...s,time,souls:{...s.souls,[a]:{...m,su,manifestations:{...d,chorus}}}};
 const target={location,combat,context:{cost:0,seconds:tempoProfile('quick').seconds,dc:1},
  soulAccess:{law:m.law,minimum:12,form:'domain',su:Math.ceil(s.soulLaws[m.law].manifestation.costs[3]/2),chorus:chorus.id}};
 const soulAccess=prepareSoulAccess(projected,{actorId:a},target);
 return !soulAccess.reason&&!priceCombatDischarge(projected,a,target,{kind:'strike',offense:{system:'soul'}},{soulAccess}).reason;
}
