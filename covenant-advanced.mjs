import {covenantNetworkTempo,covenantSovereignConduction} from './covenant-apex.mjs';
import {covenantAscension} from './covenant-refinement.mjs';
import {artifactSpiritActive} from './runic-host.mjs';
import {remoteCovenantNetwork,covenantSilenceResistance} from './covenant-identity.mjs';
import {covenantField} from './covenant-apex.mjs';
// Advanced native Covenant: self-owned spirit transformations and consent-based networks.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b,MAX=Number.MAX_SAFE_INTEGER;
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death&&artifactSpiritActive(s,a);
const known=(s,a,f)=>s.actors[a]?.knowledge.includes(f),rank=(s,a)=>s.covenant?.[a]?.proofs.length??0;
const local=(s,a,b)=>live(s,a)&&live(s,b)&&s.actors[a].location===s.actors[b].location;
const pact=(s,k)=>s.covenantPacts?.[k];
const current=(s,k,end)=>{const p=pact(s,k);return !!p&&p.state?.status==='fulfilled'&&p.state.channeled&&p.state.until>=end&&live(s,p.initiator)&&live(s,p.spirit);};
export const advancedNames=['Spiritual Transformation','Covenant Network','Harmonic Integration'];
export const advancedProofs=['transformation','network','integration'];
export const advancedPrinciples=['transformation','network','integration'];
export function withAdvancedCovenant(l){if(l.maxGrade!==9)throw Error('invalid advanced Covenant builder');return {...structuredClone(l),maxGrade:12};}
export const advancedNexusRequirements=Object.freeze([{chamber:6,node:48,link:48},{chamber:8,channel:60,link:64},{chamber:10,node:84,link:96}].map(Object.freeze));
export function advancedCovenantReady(l,m,n){const requirements=advancedNexusRequirements[n-10];return !!requirements&&Object.entries(requirements).every(([group,count])=>m.open.filter(k=>l.positions[k]?.group===group).length>=count);}
const networkTarget=(s,k,n)=>{const t=s.targets[k];return t?.covenantUse?.mode==='network'&&t.covenantUse.network===n?t:null;};
const members=(s,n)=>n.pacts.map(k=>pact(s,k).spirit);
const active=(s,n,end)=>!!n.state?.formed&&n.pacts.every(k=>current(s,k,end)&&own(n.state.joined,k));
const busy=(s,a,n)=>Object.entries(s.covenantNetworks??{}).some(([k,x])=>k!==n&&x.pacts.some(j=>pact(s,j).spirit===a&&current(s,j,s.time)&&own(x.state?.joined,j)));
export function validateAdvancedActor(s,a,l,m){const r=rank(s,a);
 if(l.maxGrade<12)return !['aspect','transformation','network','integration'].some(k=>own(m,k));
 if(own(m,'aspect')){const x=m.aspect,p=pact(s,x?.pact);if(!only(x,['pact','nature'])||p?.spirit!==a||!p.state?.embodimentUsed||x.nature!==s.spirits?.[a]?.nature||rank(s,p.initiator)<9)return false;}
 if(own(m,'transformation')?r<10||pact(s,m.transformation)?.initiator!==a||s.covenant[pact(s,m.transformation).spirit]?.aspect?.pact!==m.transformation:r>=10)return false;
 for(const [i,k] of ['network','integration'].entries()){const n=s.covenantNetworks?.[m[k]];if(own(m,k)?r<11+i||n?.owner!==a||!n.state?.formed||i===1&&!n.state.uses:r>=11+i)return false;}
 return true;
}
export function validateCovenantNetworks(s){
 if(own(s,'covenantNetworks')&&!rec(s.covenantNetworks))throw Error('invalid Covenant networks');
 for(const [k,n] of Object.entries(s.covenantNetworks??{})){
 if(!only(n,['law','owner','pacts','fact','location','state'])||!(s.covenantLaws?.[n.law]?.maxGrade>=12)||s.covenant?.[n.owner]?.law!==n.law||!Array.isArray(n.pacts)||n.pacts.length!==2||new Set(n.pacts).size!==2||!n.pacts.every(j=>pact(s,j)?.initiator===n.owner&&pact(s,j).law===n.law)||new Set(members(s,n)).size!==2||s.world?.facts[n.fact]?.entityId!==k||s.world.facts[n.fact].kind!=='fact'||!own(s.world.entities,k)||typeof n.location!=='string'||!n.location)throw Error('invalid Covenant network');
 if(!own(n,'state'))continue;const x=n.state;
 if(!only(x,['joined','formed','uses','permissions'])||!rec(x.joined)||Object.entries(x.joined).some(([j,v])=>!n.pacts.includes(j)||v!==true||!pact(s,j).state?.channeled||current(s,j,s.time)&&busy(s,pact(s,j).spirit,k))||typeof x.formed!=='boolean'||!int(x.uses,0,MAX)||!x.formed&&x.uses||x.formed&&rank(s,n.owner)<11||x.uses&&rank(s,n.owner)<12||!rec(x.permissions))throw Error('invalid network state');
 for(const [j,p] of Object.entries(x.permissions)){if(!x.formed||!own(x.joined,j)||!only(p,['target','until','source'])||!networkTarget(s,p.target,k)||!int(p.until,1,pact(s,j).state.until)||p.until-s.time>120||typeof p.source!=='string')throw Error('invalid network permission');}
 }}
export function registerCovenantNetworks(s,inputs){for(const [k,n] of Object.entries(inputs.covenantNetworks??{})){const d=s.covenantNetworks??={};if(own(d,k)||own(n,'state')||! /^[a-zA-Z0-9_-]{1,80}$/.test(k)||['__proto__','constructor','prototype'].includes(k))throw Error('invalid network registration');d[k]=structuredClone(n);}}
export const advancedKinds=['transform-spirit','integrate-spirit','join-network','leave-network','form-network','authorize-network','revoke-network'];
export function validateAdvancedTarget(s,l,t){const p=t.covenant,k=p.kind,base=['law','kind','seconds','dc','subject'];let ok=l.maxGrade>=12&&p.seconds>=4;
 if(['transform-spirit','integrate-spirit'].includes(k))ok=ok&&only(p,base)&&pact(s,p.subject)?.law===p.law;
 else {const n=s.covenantNetworks?.[p.subject];ok=ok&&n?.law===p.law&&(k==='authorize-network'?only(p,[...base,'target'])&&!!networkTarget(s,p.target,p.subject):only(p,base));}
 if(!ok)throw Error('invalid advanced Covenant target');}
export function validNetworkUse(s,t){const p=t.covenantUse,n=s.covenantNetworks?.[p.network];return only(p,['law','network','mode'])&&p.mode==='network'&&n?.law===p.law&&t.context?.actorId===n.owner&&t.location===n.location&&t.context.seconds>=4;}
// Integrated reinforcement is a finite, exact jointly granted circuit.
// The stored grant is evidence of prepaid consent, not a reusable permission.
export function networkReinforcementSource(s,a,t,seconds=0,granted=null){
 const key=t.covenantUse?.network,n=s.covenantNetworks?.[key],m=s.covenant?.[a],l=s.covenantLaws?.[m?.law],end=s.time+seconds;
 if(s.embodiedAscension!==true||!l?.refinementLaw||t.combat?.kind!=='reinforce'||t.covenantUse?.mode!=='network'||m.integration!==key||rank(s,a)<12||n?.owner!==a||n.law!==m.law||!n.state?.uses||!live(s,a)||s.actors[a].location!==n.location||t.location!==n.location||!known(s,a,n.fact)||!active(s,n,end)||covenantField(s,n.location)?.mode==='silent'&&covenantSilenceResistance(s,a)===1)return null;
 const scope=covenantSovereignConduction(s,a,key,seconds),grade=scope||12;
 const sources={};let until=granted?.sourceUntil??MAX;
 for(const k of n.pacts){
  const b=pact(s,k),loc=s.actors[b.spirit].location,permit=n.state.permissions[k];
  if(!known(s,b.spirit,n.fact)||loc!==n.location&&!scope)return null;
  if(granted){if(granted.sources?.[k]!==loc||granted.conductingGrade!==grade)return null;}
  else if(!permit||s.targets[permit.target]!==t||permit.source!==loc)return null;
  sources[k]=loc;until=Math.min(until,b.state.until,granted?MAX:permit.until);
 }
 return until>s.time&&until>=end?{until,conductingGrade:grade,sources}:null;
}
function activeNetworkReinforcement(s,n,key){
 const x=s.actors[n?.owner]?.combatReinforcement;
 return x?.effect?.system==='covenant'&&x.effect.network===key&&x.until>s.time?x:null;
}
function clearNetworkReinforcement(s,n,key){
 if(activeNetworkReinforcement(s,n,key))delete s.actors[n.owner].combatReinforcement;
}
// Composed requests expose one authorization action per actual member.
 // Authored ordinary network actions remain reusable by their eligible spirits.
 export function networkAuthorizationMember(s,a,p,targetId){
  const n=s.covenantNetworks?.[p?.subject],j=n?.pacts.find(k=>s.covenantPacts[k]?.spirit===a);
  if(!j||p.kind!=='authorize-network')return null;
  if(p.target.startsWith('covenant-combat-')&&targetId!==p.target+'-authorize-'+(n.pacts.indexOf(j)+1))return null;
  return j;
 }
 export function prepareAdvancedCovenant(s,q,t,l,m,plan,spend,certain,ready){
 const a=q.actorId,p=plan.p,k=plan.kind,r=rank(s,a),end=s.time+plan.action.seconds,bad={reason:'covenant-capability'},gate=n=>r>=n-1&&(r>=n||ready(l,m,n));
 if(l.maxGrade<12)return bad;
 if(k==='transform-spirit'||k==='integrate-spirit'){const b=pact(s,p.subject);if(!b||!current(s,p.subject,end)||!b.state.embodimentUsed||!local(s,b.initiator,b.spirit)||!known(s,a,b.fact))return bad;
 if(k==='transform-spirit')return a===b.spirit&&!m.aspect&&rank(s,b.initiator)>=9?spend(16,5,{aspect:{pact:p.subject,nature:s.spirits[a].nature},action:{...plan.action,cost:8}}):bad;
 return a===b.initiator&&gate(10)&&r===9&&s.covenant[b.spirit].aspect?.pact===p.subject?spend(20,6,{transformation:p.subject,proof:'transformation',action:{...plan.action,cost:10}}):bad;}
 const key=p.network??p.subject,n=s.covenantNetworks?.[key],x=n?.state,j=n?.pacts.find(j=>pact(s,j).spirit===a);if(!n||!known(s,a,n.fact))return bad;
 if(k==='leave-network')return j&&own(x?.joined,j)?certain({networkId:key,leave:j}):bad;
 if(k==='revoke-network')return j&&(own(x?.permissions,j)||activeNetworkReinforcement(s,n,key))?certain({networkId:key,revoke:j}):bad;
 if(k==='join-network'){if(!j||own(x?.joined,j)||rank(s,n.owner)<10||!current(s,j,end)||busy(s,a,key)||!local(s,a,n.owner)||t.location!==n.location)return bad;return spend(8,2,{networkId:key,join:j,action:{...plan.action,cost:4}});}
 if(k==='form-network'){if(a!==n.owner||r!==10||!gate(11)||x?.formed||t.location!==n.location||!n.pacts.every(j=>current(s,j,end)&&own(x?.joined,j)&&local(s,a,pact(s,j).spirit)))return bad;return spend(24,8,{networkId:key,form:true,proof:'network',action:{...plan.action,cost:12}});}
 if(k==='authorize-network'){if(!networkAuthorizationMember(s,a,p,q.targetId))return bad;const target=networkTarget(s,p.target,key),seconds=target?.combat?.scaling==='native'?covenantNetworkTempo(s,a,plan.action.seconds,key):plan.action.seconds,finish=s.time+seconds;if(!j||!active(s,n,finish)||!target||target.context.uses!==1||target.context.actorId!==n.owner||(!remoteCovenantNetwork(s,n.owner)&&(!local(s,a,n.owner)||t.location!==n.location))||s.actors[n.owner].location!==n.location||x.permissions[j]?.until>s.time||s.time>MAX-seconds-120)return bad;
 const until=Math.min(...n.pacts.map(j=>pact(s,j).state.until),finish+120),duration=target.combat?.kind==='reinforce'?target.combat.allocation?.seconds??0:0;if(until<finish+target.context.seconds+duration)return bad;
 if(p.target.startsWith('covenant-combat-')&&!s.targets[p.target+'-prepare']?.progress)return bad;return spend(6,2,{networkId:key,permit:{j,target:p.target,until,source:t.location},action:{...plan.action,seconds,cost:3}});}
 if(k==='channel-harmony'&&p.mode==='network'){if(a!==n.owner||!gate(12)||typeof q.targetId!=='string'||s.targets[q.targetId]!==t||t.context.uses!==1||t.location!==n.location||!active(s,n,end)||x.uses===MAX||!n.pacts.every(j=>{const z=x.permissions[j];return z?.target===q.targetId&&z.until>=end&&z.source===s.actors[pact(s,j).spirit].location&&(remoteCovenantNetwork(s,a)||local(s,a,pact(s,j).spirit));}))return bad;
 const interference=Object.entries(s.covenantNetworks??{}).filter(([k,z])=>k!==key&&z.location===n.location&&active(s,z,end)&&s.actors[z.owner].location===n.location&&members(s,z).every(b=>s.actors[b].location===n.location)).length;
 // An earned sovereign nexus channels higher paid output through its
 // completed links. The permissions still bind the exact target; no
 // spirit reserve is silently debited or reused.
 const contact=t.combat?.scaling==='native'&&['strike','area','guard'].includes(t.combat.kind),scope=contact?covenantSovereignConduction(s,a,key,plan.action.seconds):0;
 const flow=scope?covenantAscension(s,l,m,scope):0,mature=flow>44;
 const factor=mature?1+Math.floor((flow-44)**2/256):1;
 // Harmonic Integration remains usable without a sovereign field. Its
 // network output is limited to that earned topology, not the owner's
 // higher personal anatomy. The prepared grade belongs to this contact.
 const conductingGrade=contact&&s.embodiedAscension===true&&l.refinementLaw?scope||Math.min(r,12):undefined;
 return spend(28*factor,mature?6:9,{networkId:key,networkUse:true,...(conductingGrade?{conductingGrade}:{}),proof:r===11?'integration':null,modifier:plan.modifier+12,action:{...plan.action,dc:plan.action.dc+2*Math.min(6,interference)}});}
 return bad;
}
export function consumeAdvancedPermission(s,p){if(p.networkUse)s.covenantNetworks[p.networkId].state.permissions={};}
export function applyAdvancedCovenant(s,a,m,p){if(p.aspect)m.aspect={...p.aspect};if(p.transformation)m.transformation=p.transformation;
 if((p.withdraw||p.settle)&&p.pactId)for(const [key,n] of Object.entries(s.covenantNetworks??{}))if(n.pacts.includes(p.pactId))clearNetworkReinforcement(s,n,key);
 if(!p.networkId)return;const n=s.covenantNetworks[p.networkId],x=n.state??={joined:{},formed:false,uses:0,permissions:{}};
 if(p.join)x.joined[p.join]=true;
 if(p.leave){delete x.joined[p.leave];delete x.permissions[p.leave];clearNetworkReinforcement(s,n,p.networkId);}
 if(p.revoke){delete x.permissions[p.revoke];clearNetworkReinforcement(s,n,p.networkId);}
 if(p.form){x.formed=true;m.network=p.networkId;}
 if(p.permit){const {j,...z}=p.permit;x.permissions[j]=z;}
 if(p.networkUse){x.uses++;if(p.proof)m.integration=p.networkId;}
}
export function advancedCovenantView(s,a,l,m){return l.maxGrade>=12?{...(m.aspect?{spiritualAspect:{...m.aspect}}:{}),...(m.transformation?{integratedAspect:pact(s,m.transformation).spirit}:{}),networks:Object.entries(s.covenantNetworks??{}).filter(([,n])=>(n.owner===a||members(s,n).includes(a))&&known(s,a,n.fact)).map(([id,n])=>({id,owner:n.owner,pacts:[...n.pacts],active:active(s,n,s.time),...(n.state?{state:structuredClone(n.state)}:{})}))}:{};}
