// Reusable combat applications are not reusable quest proofs or permissions.
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
export function recurringCombat(t){return t?.combat?.repeatable===true;}
// A fulfilled, unspent base harmony application is a genuine tactical
// option, but never a reusable combat routine. Its actual planner still
// checks the practitioner, location, cost, independent pact and anatomy.
export function availableTacticalApplication(s,a,t){
 if(recurringCombat(t))return true;
 const u=t?.covenantUse,p=s.covenantPacts?.[u?.pact],m=s.covenant?.[a],l=s.covenantLaws?.[m?.law],c=t?.combat,ctx=t?.context;
 if(u?.mode==='network'){
  const n=s.covenantNetworks?.[u.network],v=n?.state;
  return !!(n?.owner===a&&m?.integration===u.network&&u.law===m.law&&v?.formed&&v.uses&&ctx?.actorId===a&&ctx.uses===1&&!ctx.successFacts.length&&['strike','area','guard'].includes(c?.kind)&&t.location===n.location&&s.actors[a]?.location===n.location&&s.actors[a].knowledge.includes(n.fact)&&n.pacts.every(k=>{
   const pact=s.covenantPacts[k],permit=v.permissions[k],partner=s.actors[pact?.spirit];
   return v.joined[k]&&pact?.state?.status==='fulfilled'&&pact.state.channeled&&pact.state.until>=s.time+ctx.seconds&&partner?.living?.health.hp&&permit&&s.targets[permit.target]===t&&permit.until>=s.time+ctx.seconds&&permit.source===partner.location;
  }));
 }
 // A specific grant is a single-use opportunity, not a recurring spell.
 // The actual native planner still checks actor, location, remaining CRU,
 // exact source, duration, anatomy and permission at resolution.
 if(['cooperative','projection','embodiment'].includes(u?.mode)&&p?.initiator===a&&p.law===m?.law&&u.law===m.law&&p.state?.status==='fulfilled'&&p.state.channeled&&ctx?.actorId===a&&ctx.uses===1&&!ctx.successFacts.length&&['strike','area','guard'].includes(c?.kind)){
  const permit=p.state.permission;
  return !!(permit?.mode===u.mode&&s.targets[permit.target]===t&&permit.until>=s.time+ctx.seconds&&s.actors[a].knowledge.includes(p.fact)&&t.location===s.actors[a].location&&s.actors[p.spirit]?.location===permit.source);
 }
 return !!(s.embodiedAscension===true&&l?.studyRequirements?.communication>=28800&&m.proofs.length>=5&&u&&!u.mode&&u.law===m.law&&
  p?.law===m.law&&p.initiator===a&&p.state?.status==='fulfilled'&&!p.state.channeled&&p.state.until>=s.time+ctx?.seconds&&s.actors[a].knowledge.includes(p.fact)&&
  ctx?.actorId===a&&ctx.uses===1&&t.progress===0&&!ctx.successFacts.length&&['strike','area','guard'].includes(c?.kind));
}
export function validCombatRoutine(s,t){
 const c=t.combat;
 if(!own(c,'repeatable'))return true;
 if(c.repeatable!==true||t.context.uses!==1||t.context.successFacts.length||!(['strike','area','guard','recover','battlefield','reposition','control','reinforce'].includes(c.kind)||c.kind==='position'&&c.mode==='soul-veiled'||c.kind==='team'&&(c.mode==='withdrawal-call'||['cover','opening','withdrawal'].includes(c.mode)&&typeof c.agreement==='string')) )return false;
 // Only renewable permissions may recur. A permission-consuming native
 // resolver still has to acquire a new permission or prepaid charge each time.
 if(t.covenantUse&&!['cooperative','projection','embodiment','network','spirit-form'].includes(t.covenantUse.mode))return false;
 if(t.mysticismUse&&! [undefined,'manifestation','sanctified','domain','incarnation','sanctum','legate','mandate','sovereign','concord','theophany'].includes(t.mysticismUse.mode))return false;
 if(t.soulAccess&&(t.soulAccess.trait||!['projection','incarnation','split','domain','world','primordial'].includes(t.soulAccess.form)))return false;
 if(t.godhoodUse&&!['domain','anchor','authority','manifestation','delegated','kingdom','personal-law'].includes(t.godhoodUse.mode))return false;
 // These local timed Arcane applications are renewable, not prepaid one-use
 // permissions. prepareArcaneUse rechecks the actual sustained spell, field,
 // Release, Domain, local World or Personal Law, location, duration and mana for EVERY application.
 // Remote/astral and constitutional origin access remain excluded.
 if(t.arcaneUse){const p=s.arcaneSpells[t.arcaneUse.spell];if(!p||t.arcaneUse.origin||![undefined,'release','domain','world','personal'].includes(t.arcaneUse.manifestation))return false;}
 // Local owned linked cores, arrays and active authority are renewable
 // applications: the Runic planner rechecks each node, duration and debit.
 // Foreign construct operation and realm-relay proofs remain separate.
 if(t.runicUse&&['construct','relay'].some(k=>own(t.runicUse,k)))return false;
 // Spatial authority is a timed personal field, not a consumed permission.
 // authorityApplication rechecks locality, duration, SRU and strain each use.
 return true;
}
export function completedCombat(t,success=false){
 return !!t?.context&&t.context.uses===(recurringCombat(t)?1:0)&&(!success||(recurringCombat(t)?t.progress>=1:t.progress===1));
}
