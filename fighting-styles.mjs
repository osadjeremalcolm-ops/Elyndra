import {unpersonified} from './species.mjs';
import {interruptedSince} from './combat-combinations.mjs';
import {contactSource} from './native-imbuement.mjs';
// A fighting style is a known authored method. A move's proof and experience
// come only from this actor's existing drill and combat receipts.
import {isDeepStrictEqual} from 'node:util';
import {progress,contested,timedAction} from './skill-practice.mjs';
import {weaponSkill} from './weapon-training.mjs';
import {activeRecovery} from './combat-timing.mjs';
import {heldPracticeWeapon} from './crafted-equipment.mjs';
import {evaluateRequirements,numericRequirements} from './technique-requirements.mjs';

const own=(o,k)=>o!=null&&Object.hasOwn(o,k);
const valid=k=>typeof k==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(k)&&!own(Object.prototype,k);
export const styleReference=x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===2&&valid(x.fact)&&valid(x.move);
const school=(s,fact)=>s.world?.facts[fact]?.method;
const moveOf=(m,id)=>m?.kind==='fighting'?m.moves.find(v=>v.id===id):null;
const forms={strike:['attack','counter'],control:['control'],brace:['defence'],evade:['evasion']};
export const fightingSources=Object.freeze({martial:'martial',arcane:'arcane',soul:'souls',runic:'runic',dimensional:'dimensional',
 transmutation:'transmutation',covenant:'covenant',mysticism:'mysticism'});
function matches(c,x){
 if(c.kind==='guard')return forms[c.mode]?.includes(x.form)&&c.repeatable===true;
 if(c.kind==='control')return ['grapple','escape','disarm','maintain','pin','capture'].includes(c.mode)&&x.form==='control';
 return c.kind==='strike'&&forms.strike.includes(x.form)&&(c.damageKind==='kinetic'||!!c.imbue)&&(c.reach??2)<=2&&
  !c.naturalForm&&!c.hunterKit&&!!c.weapon===(x.skill!=='unarmed');
}
export function validStyleTarget(s,t){
 const c=t.combat,ref=c.style;
 if(!styleReference(ref)||!t.context.requiresKnowledge?.includes(ref.fact))return false;
 const x=moveOf(school(s,ref.fact),ref.move);
 return !!x&&matches(c,x);
}

// Retain a person's own work on an unchanged movement across revisions.
// An amended foundation also changes any later movement that relies on
// its demonstration. Editorial names and dependency order are immaterial.
function unchanged(m,p,x){
 const seen=new Set(),remaining=[x.id];
 while(remaining.length){
  const id=remaining.pop();
  if(seen.has(id))continue;
  seen.add(id);
  const now=moveOf(m,id),old=moveOf(p,id);
  if(!old||!now||['skill','form','intensity','system','opposition','seconds'].some(k=>old[k]!==now[k])||
     !isDeepStrictEqual(numericRequirements(now.foundations),numericRequirements(old.foundations))||
     !isDeepStrictEqual(now.requiresMoves?.toSorted(),old.requiresMoves?.toSorted()))return false;
  if(now.requiresMoves)remaining.push(...now.requiresMoves);
 }
 return true;
}
function root(s,fact,x){
 let m=school(s,fact);
 while(m?.parent){
  const p=school(s,m.parent);
  if(!unchanged(m,p,x))break;
  if(!(s.world.facts[m.parent].revision<s.world.facts[fact].revision))break;
  fact=m.parent;m=p;
 }
 return fact;
}
function line(book,s,a,fact,x){
 const key=JSON.stringify([a,root(s,fact,x),x.id]);
 if(!book.has(key))book.set(key,{successes:0,setbacks:0,contacts:0,proven:false});
 return book.get(key);
}
function priorMoves(book,s,a,fact,x){
 const m=school(s,fact);
 return x.requiresMoves.map(move=>{
  const prior=moveOf(m,move);
  return {move,name:prior.name,proven:line(book,s,a,fact,prior).proven};
 });
}
// Only an actual proof in the pupil's journal counts. A known manual,
// the author's proof or a successfully completed different branch cannot.
const balance={supporting:{skills:{balance:2}}};
export function movementReader(s,a,fact,book){
 return x=>{
  const requirements=x.foundations??(x.form==='evasion'?balance:null);
  if(!requirements&&!x.requiresMoves)return {};
  const foundation=requirements?evaluateRequirements(s,a,requirements,x.system,x.skill):
   {ready:true,modifier:0,missing:[],rows:[]};
  const require=(kind,key,met)=>{
   const row={kind,key,current:Number(met),minimum:1,met,role:'mandatory'};
   foundation.rows.push(row);
   if(!met){foundation.ready=false;foundation.missing.push(row);}
  };
  // Earlier forms keep their original native delivery and proof laws.
  if(x.system&&(x.foundations||x.requiresMoves))require('system',x.system,!!s[fightingSources[x.system]]?.[a]);
  if(x.requiresMoves){
   foundation.requiresMoves=priorMoves(book??=history(s),s,a,fact,x);
   for(const v of foundation.requiresMoves)require('moves',v.move,v.proven);
  }
  return {foundation};
 };
}
const styleThresholds=[[10,1],[25,3],[60,6],[150,10]];
const movementStages=['Proven','Practised','Skilled','Expert','Mastered'];
export const movementStage=(rank,proven)=>proven?movementStages[rank]:'Unproven';
export const nextStylePractice=rank=>styleThresholds[rank]?.[0];
function degree(e){
 const p=progress(e);
 // Higher control requires evidence under pressure. Rehearsal alone
 // can prove the movement but cannot establish battlefield mastery.
 const rank=styleThresholds.filter(([n,k])=>p.practice>=n&&e.contacts>=k).length;
 return {proven:e.proven,practice:p.practice,contacts:e.contacts,rank,stage:movementStage(rank,e.proven)};
}
function evidence(s,h){
 const r=h.result,c=r.combat,d=r.check?.method;
 return d&&school(s,d.fact)?.kind==='fighting'||own(c,'style')||own(h,'styleDefence')||
  (c&&!c.interrupted&&own(s.targets[h.encounterAction?.targetId]?.combat,'style'));
}
export function collectStyleHistory(s,h,rows){
 if(evidence(s,h))rows.push(h);
}
function learn(e,won){if(won)e.successes++;else e.setbacks++;}
function stats(e,x){
 const {rank,practice,contacts}=degree(e);
 const intensity=x.intensity;
 const bonus=intensity+rank+(x.form==='counter'?2:0);
 // High commitment costs disproportionately more stamina. Mastery helps
 // control a compatible paid channel, never its upkeep or item wear.
 const effort=Math.max(1,intensity*intensity-(x.system?rank:0));
 return {rank,practice,contacts,bonus,effort};
}
function proof(s,ref,x,e,weapon,response,window){
 const m=school(s,ref.fact);
 return {fact:ref.fact,move:x.id,name:m.name,technique:x.name,skill:x.skill,form:x.form,
  ...stats(e,x),...(x.system?{system:x.system}:{}),...(weapon?{weapon}:{}),...(response?{response}:{}),...(window?{window}:{})};
}
const invalid=()=>{throw Error('invalid fighting style history');};
function replay(s,rows,verify=false){
 const book=new Map(),answers=new Set(),guards=new Map();
 let journal;
 const priorAt=revision=>{
  journal??=new Map(Object.values(s.history).map(h=>[h.result.revision,h]));
  return journal.get(revision);
 };
 for(const h of rows.toSorted((a,b)=>a.result.revision-b.result.revision)){
  const r=h.result,c=r.combat,d=r.check?.method,q=h.encounterAction;
  if(d&&school(s,d.fact)?.kind==='fighting'){
   const m=school(s,d.fact),x=moveOf(m,d.move);
   if(!x||x.skill!==r.check.skill||verify&&x.requiresMoves&&priorMoves(book,s,r.check.actorId,d.fact,x).some(v=>!v.proven))invalid();
   const e=line(book,s,r.check.actorId,d.fact,x);
   if(r.elapsed>=x.seconds&&(r.roll!=null||r.dc>=10||r.check.opposed)&&r.success)e.proven=true;
   if(r.roll!=null&&r.elapsed>=x.seconds)learn(e,r.success);
  }
  const t=s.targets[q?.targetId],ref=t?.combat?.style,v=c?.style;
  if(v||verify&&evidence(s,h)&&c&&!c.interrupted&&ref){
   if(!v||!ref||!validStyleTarget(s,t)||t.context.actorId!==q.actorId||q.intent!=='attempt'||
      t.combat.kind!==c.kind||c.interrupted||!timedAction(r))invalid();
   const x=moveOf(school(s,ref.fact),ref.move),e=line(book,s,q.actorId,ref.fact,x);
   if(verify){
    if(!e.proven||!isDeepStrictEqual(v,proof(s,ref,x,e,v.weapon,v.response,v.window))||
       (c.kind!=='guard'&&(c.fighting?.skill!==x.skill||c.weapon?.item!==v.weapon))||
       (c.kind==='guard'&&(c.mode!==t.combat.mode||!!v.weapon!==(x.form==='defence'&&x.skill!=='unarmed')))||
       v.weapon&&weaponSkill(s,v.weapon)!==x.skill||
       (x.form==='counter')!==!!v.response)invalid();
    if(x.system&&c.kind==='strike'&&x.system!==(c.offense?.system??c.reinforcement?.system))invalid();
    const requiresWindow=!!x.system&&(c.kind!=='strike'||!c.offense&&c.reinforcement?.prepaid===true);
    if(requiresWindow!==!!v.window)invalid();
    if(v.window){
     const active=priorAt(v.window)?.result.combat;
     if(v.window>=r.revision||active?.actorId!==q.actorId||active.kind!=='reinforce'||
        !active.established||active.reinforcement?.system!==x.system)invalid();
    }
    if(v.response){
     const prior=priorAt(v.response),miss=prior?.result.combat;
     if(!miss?.fighting||miss.kind!=='strike'||miss.hit!==false||miss.opponent!==q.actorId||
        prior.encounterAction.actorId!==c.opponent||prior.result.revision>=r.revision||answers.has(v.response))invalid();
     answers.add(v.response);
    }
   }
   if(c.kind==='guard'){
    if(r.success)guards.set(r.revision,{a:q.actorId,e,form:x.form});
   }else if(contested(r)){
    learn(e,r.success);e.contacts++;
   }
  }else if(verify&&own(c,'style'))invalid();
  // Only a guard which actually met a contested close attack is practice.
  // Keep its provenance on the private transaction, outside the attacker's view.
  if(own(h,'styleDefence')){
   const g=guards.get(h.styleDefence);
   if(!g||g.a!==c?.opponent||!c?.fighting||c.kind!=='strike'||c.interrupted||
      c.guard!==(g.form==='evasion'?'evade':'brace'))invalid();
   if(contested(r)&&(g.form==='evasion'||r.success)){g.e.contacts++;learn(g.e,g.form==='evasion'?!r.success:true);}
   guards.delete(h.styleDefence);
  }
 }
 return book;
}
export function validateStyleHistory(s,rows){if(rows.length)replay(s,rows,true);}
function history(s){return replay(s,Object.values(s.history??{}).filter(h=>evidence(s,h)));}
export function fightingStyleView(s,a,selection){
 const known=s.actors[a]?.knowledge?.filter(k=>school(s,k)?.kind==='fighting'&&(!selection||selection.has(k)))??[];
 if(!known.length)return {};
 const book=history(s);
 const selected=(fact,x)=>!selection?.get(fact)?.length||selection.get(fact).includes(x.id);
 return {fightingStyles:known.map(fact=>{
  const m=school(s,fact),read=movementReader(s,a,fact,book);
  // In a focused read, collapse only a genuine carry-over. A change to
  // the requirements of any earlier movement starts a separate record.
  const children=selection?known.filter(k=>school(s,k).parent===fact):[];
  const moves=selection?m.moves.filter(x=>selected(fact,x)&&!children.some(k=>{
   const child=school(s,k);
   return moveOf(child,x.id)?.name===x.name&&selected(k,x)&&unchanged(child,m,x);
  })):m.moves;
  return {fact,name:m.name,...(known.includes(m.parent)?{parent:m.parent}:{}),moves:moves.map(x=>{
   const e=line(book,s,a,fact,x);
   return {move:x.id,name:x.name,skill:x.skill,form:x.form,intensity:x.intensity,...(x.system?{system:x.system}:{}),
    ...degree(e),...(e.proven?stats(e,x):{}),...read(x)};
  })};
 })};
}

function opening(s,a,b,seconds){
 const recovery=activeRecovery(s,b,seconds);
 if(recovery?.cause!=='exertion')return;
 const h=s.history[recovery.receipt],c=h?.result.combat;
 if(h?.result?.arena||c?.kind!=='strike'||!c.fighting||c.hit!==false||c.opponent!==a||h.encounterAction.actorId!==b||
   interruptedSince(s,a,b,recovery.revision))return;
 return recovery.revision;
}
function availableWeapon(s,a,skill,seconds){
 const item=s.goods?.equipment?.[a]?.weapon;
 if(!item||weaponSkill(s,item)!==skill||!heldPracticeWeapon(s,a,item,seconds))return;
 return item;
}
export function prepareStyle(s,q,t,p,seconds,paid){
 const a=q.actorId,ref=t.combat.style,actor=s.actors[a],h=actor.living?.health;
 const bad={reason:'fighting-style-unavailable'};
 if(!validStyleTarget(s,t)||!actor.knowledge.includes(ref.fact)||unpersonified(actor)||!h?.stamina)return bad;
 const x=moveOf(school(s,ref.fact),ref.move),book=history(s),e=line(book,s,a,ref.fact,x);
 if(!e.proven||h.injuries.some(i=>i.blocks?.includes(x.skill)))return bad;
 const {foundation}=movementReader(s,a,ref.fact,book)(x);
 if(foundation?.ready===false)return {reason:'technique-foundation'};
 if(x.system&&x.system!==(p.offense?.system??p.reinforcement?.system??paid?.system))return {reason:'fighting-style-source'};
 let weapon=p.weapon?.item;
 if(p.kind==='guard'){
  if(x.form==='defence'&&x.skill!=='unarmed'){
   weapon=availableWeapon(s,a,x.skill,seconds);
   if(!weapon||h.injuries.some(i=>i.blocks?.includes('grip')))return bad;
  }
 }else if(p.fighting?.skill!==x.skill)return {reason:'fighting-style-carrier'};
 const response=x.form==='counter'?opening(s,a,p.opponent,seconds):null;
 if(x.form==='counter'&&!response)return {reason:'fighting-style-opening'};
 const window=x.system&&!p.offense&&(p.reinforcement??paid)?.prepaid?actor.combatReinforcement?.revision:null;
 const style=proof(s,ref,x,e,weapon,response,window);
 if(p.kind==='guard')return {...p,style};
 return {...p,style,...(foundation?{styleFoundation:foundation}:{}),precision:(p.precision??0)+style.bonus+(foundation?.modifier??0)};
}
export function guardedStyle(s,b,g,seconds,paid){
 if(!g?.receipt||!s.targets[g.targetId]?.combat?.style)return null;
 const v=s.history[g.receipt]?.result.combat?.style,h=s.actors[b].living.health;
 if(!v||v.system&&(v.system!==paid?.system||v.window!==s.actors[b].combatReinforcement?.revision)||v.weapon&&v.weapon!==availableWeapon(s,b,v.skill,seconds)||
   h.injuries.some(i=>i.blocks?.some(k=>k===v.skill||k==='movement'||v.weapon&&k==='grip')))return null;
 const x=moveOf(school(s,v.fact),v.move);
 const {foundation}=movementReader(s,b,v.fact)(x);
 if(foundation?.ready===false)return null;
 return {revision:g.revision,bonus:Math.max(0,v.bonus+(foundation?.modifier??0))};
}

// Only add variations of an action the NPC would already consider. An
// expensive form can lose to the ordinary action under reserve pressure.
export function stylePreference(actor,v){
 if(!v||v.foundation?.ready===false)return 0;
 const h=actor.living.health,low=h.stamina<=Math.floor(h.maxStamina/4);
 const caution=actor.agency.personality.caution;
 // Even the lightest delivery costs two points before style effort.
 // Under strain a cheap movement can still be worth using. A flat
 // penalty discarded light forms first and favoured costly commitments.
 if(h.stamina<2+v.effort)return 0;
 return 3*(v.bonus+(v.foundation?.modifier??0))-Math.ceil(v.effort*caution/100)-(low?v.effort:0);
}
export function styleChoices(s,a,options,first=false){
 const known=fightingStyleView(s,a).fightingStyles;
 if(!known)return options;
 const actor=s.actors[a],item=s.goods?.equipment?.[a]?.weapon,weapon=weaponSkill(s,item);
 const all=known.flatMap(({fact,moves})=>moves.filter(x=>x.proven&&x.foundation?.ready!==false).map(x=>({...x,fact})))
  .sort((x,y)=>stylePreference(actor,y)-stylePreference(actor,x)||x.effort-y.effort);
 const choices=[];
 for(const option of options){
  const contact=option.imbue?contactSource(option):null;
  const base=contact?.input??option.unarmed??option.weapon??option.martialStrike??option.genesisCombat;
  const styleSkill=option.stance==='evade'?'footwork':option.control?'wrestling':
   option.imbue==='weapon'||option.weapon||base?.weapon?weapon:'unarmed';
  const allowed=option.stance==='brace'?['defence']:option.stance==='evade'?['evasion']:
   option.control&&matches({kind:'control',mode:option.control.mode},{form:'control'})?['control']:
   base?.opponent?['attack','counter']:[];
  if(!first)choices.push(option);
  if(allowed.length&&!option.style){
   const source=contact?contact.system:option.martialStrike?'martial':option.genesisCombat?'transmutation':
    base?.technique?'martial':base?.spell?'arcane':base?.nativeApplication?
     (s.targets[base.nativeApplication]?.soulAccess?'soul':'transmutation'):actor.combatReinforcement?.effect.system;
   // The planner checks the full bill, including force, tempo and
   // combinations. Keep cheaper alternatives until it can do so.
   const offered=new Map();
   for(const x of all){
    if(!allowed.includes(x.form)||x.system&&x.system!==source||x.skill!==styleSkill&&!(option.stance==='brace'&&x.skill===weapon)||
       x.form==='counter'&&!activeRecovery(s,base.opponent)||stylePreference(actor,x)<=0)continue;
    const key=[x.form,x.system,x.skill].join('/');
    if((offered.get(key)??Infinity)<=x.effort)continue;
    offered.set(key,x.effort);
    choices.push({...option,style:{fact:x.fact,move:x.move}});
   }
  }
  if(first)choices.push(option);
 }
 return choices;
}
