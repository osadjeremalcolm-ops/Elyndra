import {prepareOwnedMaterial,applyRecipeBatch} from './goods.mjs';
import {advanceHealth} from './living-actor.mjs';
// Independent spiritual lineages use the same proof, parent and receipt pattern
// as biological evolution, but pay their own resonance, not biological resources.
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=x=>!!x&&typeof x==='object'&&!Array.isArray(x),only=(x,ks)=>rec(x)&&Object.keys(x).every(k=>ks.includes(k));
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!['__proto__','constructor','prototype'].includes(x);
const int=(x,min,max)=>Number.isSafeInteger(x)&&x>=min&&x<=max,label=x=>typeof x==='string'&&x.trim().length>0&&x.length<=160;
const unique=x=>Array.isArray(x)&&new Set(x).size===x.length;
export const spiritEvolutionKinds=['prove-spirit-form','evolve-spirit'];
function validTrial(x){return only(x,['location','cru','strain','seconds','dc'])&&id(x.location)&&int(x.cru,1,1000000)&&int(x.strain,0,24)&&int(x.seconds,1,3600)&&int(x.dc,1,1000);}
function root(fs,k){const seen=new Set();while(own(fs,k)){if(seen.has(k))return;seen.add(k);if(!own(fs[k],'parent'))return k;k=fs[k].parent;}}
export function validSpiritLineage(d){
 if(!own(d,'lineage'))return true;const x=d.lineage,fs=x?.forms;
 if(d.artifact||!only(x,['name','potential','forms'])||!label(x.name)||!rec(fs)||!int(Object.keys(fs).length,1,24)||!only(x.potential,['name','roots'])||!label(x.potential.name)||!unique(x.potential.roots)||!x.potential.roots.length)return false;
 for(const [k,f] of Object.entries(fs)){
  if(!id(k)||!only(f,['name','appearance','parent','proofs','trial','minimumGrade','minimumHp','hp','reserve','resistance','material'])||!label(f.name)||!label(f.appearance)||!root(fs,k)||!rec(f.proofs)||!int(Object.keys(f.proofs).length,1,6)||!Object.entries(f.proofs).every(([p,t])=>id(p)&&validTrial(t))||!validTrial(f.trial)||!int(f.minimumGrade,1,15)||!int(f.minimumHp,1,1000000)||!int(f.hp,1,1000000)||!int(f.reserve,1,1000000)||!only(f.resistance,['spiritual','environment','magical','kinetic'])||!Object.values(f.resistance).every(v=>int(v,0,90))||own(f,'material')&&(!only(f.material,['item','quantity'])||!id(f.material.item)||!int(f.material.quantity,1,1000000)))return false;
 }
 return x.potential.roots.every(k=>own(fs,k)&&!own(fs[k],'parent'));
}
const lineage=(s,a)=>s.spirits?.[a]?.lineage;
const form=(s,a,k)=>lineage(s,a)?.forms?.[k];
const current=(s,a)=>s.covenant?.[a]?.spiritForm;
const eligible=(s,a,k)=>!!form(s,a,k)&&lineage(s,a).potential.roots.includes(root(lineage(s,a).forms,k));
const parentReady=(s,a,f)=>(current(s,a)?.form??null)===(f.parent??null);
function proofReceipt(s,a,k,p,receipt){const r=s.history?.[receipt]?.result,x=r?.covenant?.spiritTrial;return r?.success&&x?.actor===a&&x.form===k&&x.proof===p;}
export function validateSpiritEvolution(s,a,m){
 const trials=m.spiritTrials??{};if(!rec(trials))return false;
 for(const [k,ps] of Object.entries(trials)){if(!eligible(s,a,k)||!rec(ps)||!Object.entries(ps).every(([p,r])=>own(form(s,a,k).proofs,p)&&id(r)&&proofReceipt(s,a,k,p,r)))return false;}
 function valid(x,upper){const f=form(s,a,x?.form),r=s.history?.[x?.receipt]?.result,e=r?.covenant?.spiritEvolution;if(!only(x,['form','receipt','revision','prior'])||!eligible(s,a,x.form)||!id(x.receipt)||!int(x.revision,1,upper)||r?.revision!==x.revision||!r.success||e?.actor!==a||e.form!==x.form||!Object.keys(f.proofs).every(p=>proofReceipt(s,a,x.form,p,trials[x.form]?.[p])&&s.history[trials[x.form][p]].result.revision<x.revision))return false;return f.parent?x.prior?.form===f.parent&&valid(x.prior,x.revision-1):!own(x,'prior');}
 return !own(m,'spiritForm')||valid(m.spiritForm,s.revision);
}
export function validateSpiritEvolutionTarget(s,t){const p=t.covenant,f=form(s,p.actor,p.form),trial=p.kind==='prove-spirit-form'?f?.proofs?.[p.proof]:f?.trial;if(!only(p,['law','kind','seconds','dc','actor','form',...(p.kind==='prove-spirit-form'?['proof']:[])])||!id(p.actor)||!id(p.form)||!s.covenant?.[p.actor]||s.covenant[p.actor].law!==p.law||!trial||t.location!==trial.location||p.seconds!==trial.seconds||p.dc!==trial.dc)throw Error('invalid spirit evolution target');}
export function prepareSpiritEvolution(s,q,t,m,plan){const a=q.actorId,p=t.covenant,f=form(s,a,p.form),proof=p.kind==='prove-spirit-form',trial=proof?f?.proofs?.[p.proof]:f?.trial,bad={reason:'spirit-evolution-capability'};
 if(a!==p.actor||!eligible(s,a,p.form)||!parentReady(s,a,f)||!trial||m.proofs.length<f.minimumGrade||s.actors[a].living.health.hp<f.minimumHp||s.actors[a].living.health.maxHp>Number.MAX_SAFE_INTEGER-f.hp)return bad;
 const ps=m.spiritTrials?.[p.form]??{};if(proof?own(ps,p.proof):!Object.keys(f.proofs).every(k=>own(ps,k)))return bad;
 if(m.cru<trial.cru)return {reason:'covenant-resonance'};if(m.strain+trial.strain>s.covenantLaws[m.law].maxStrain)return {reason:'covenant-strain'};
 const material=!proof&&f.material?prepareOwnedMaterial(s,a,f.material.item,f.material.quantity):undefined;if(material?.reason)return {reason:'spirit-evolution-material'};
 return {...plan,cru:trial.cru,strain:trial.strain,spiritStep:{actor:a,form:p.form,...(proof?{proof:p.proof}:{}),...(material?{material}: {})}};
}
export function applySpiritEvolution(s,q,p,success){const x=p.spiritStep;if(!x)return {};const a=q.actorId,m=s.covenant[a],f=form(s,a,x.form);const materials=x.material?applyRecipeBatch(s,a,x.material,success):undefined;if(!success)return materials?{spiritMaterials:materials}:{};
 if(x.proof){((m.spiritTrials??={})[x.form]??={})[x.proof]=q.requestId;return {spiritTrial:{actor:a,form:x.form,proof:x.proof}};}
 const prior=m.spiritForm,actor=s.actors[a];actor.living=advanceHealth(actor.living,actor.living.health.maxHp+f.hp,s);m.spiritForm={form:x.form,receipt:q.requestId,revision:s.revision,...(prior?{prior}:{})};return {...(materials?{spiritMaterials:materials}:{}),spiritEvolution:{actor:a,form:x.form,name:f.name,appearance:f.appearance,maxHpDelta:f.hp,reserveBonus:spiritReserveBonus(s,a),resistance:{...f.resistance}}};
}
export function spiritReserveBonus(s,a){let n=0;for(let x=current(s,a);x;x=x.prior)n+=form(s,a,x.form)?.reserve??0;return n;}
export const spiritResistance=(s,a,channel)=>form(s,a,current(s,a)?.form)?.resistance?.[channel]??0;
export function spiritEvolutionView(s,a){const x=lineage(s,a);if(!x)return {};const c=current(s,a),f=form(s,a,c?.form);return {spiritEvolution:{lineage:x.name,...(f?{form:c.form,name:f.name,appearance:f.appearance,reserveBonus:spiritReserveBonus(s,a),resistance:{...f.resistance}}:{}),...(s.covenant[a]?.assessed?{potential:x.potential.name}:{}),nextForms:Object.entries(x.forms).filter(([k,v])=>eligible(s,a,k)&&parentReady(s,a,v)&&Object.keys(v.proofs).some(p=>own(s.covenant[a]?.spiritTrials?.[k],p))).map(([k,v])=>({form:k,name:v.name,completed:Object.keys(s.covenant[a].spiritTrials[k]),required:Object.keys(v.proofs).length}))}};}
