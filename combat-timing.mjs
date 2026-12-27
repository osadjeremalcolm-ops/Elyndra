import {feralRush} from './ancestral-gifts.mjs';
// Combat tempo uses the world clock; no separate round counter or queued attack.
import {completedCombat} from './combat-routine.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const int=(x,min=0,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(x)&&x>=min&&x<=max;
const profiles=Object.freeze({quick:{seconds:2,recovery:2},committed:{seconds:5,recovery:5},heavy:{seconds:8,recovery:10}});
export function tempoProfile(tempo){return own(profiles,tempo)?profiles[tempo]:null;}
export function activeRecovery(s,a,seconds=0){
 const x=s.actors[a]?.combatRecovery;
 return x&&x.until>s.time&&x.until-s.time>=seconds?x:null;
}
export function validateRecovery(s,a){
 const x=s.actors[a].combatRecovery;if(!own(s.actors[a],'combatRecovery'))return;
 const t=s.targets[x?.targetId],r=typeof x?.receipt==='string'&&s.history?.[x.receipt]?.result,c=r?.combat;
 const e=c?.recovery?.find(z=>z.actorId===a),impact=c?.kind==='area'?c.impacts?.find(z=>z.opponent===a):c;
 const feint=t?.combat?.kind==='control'&&t.combat.mode==='feint'&&!!c?.feint&&c.tempo==='quick'&&x?.cause==='exertion';
 if(!x||Object.keys(x).length!==5||!s.actors[a].living||!feint&&(!['strike','area'].includes(t?.combat?.kind)||!tempoProfile(t.combat.tempo))||!completedCombat(t)||!int(x.revision,1,s.revision)||!int(x.until,1)||x.until-s.time>10||!['exertion','stagger'].includes(x.cause)||r?.revision!==x.revision||r?.status!=='committed'||!feint&&!['strike','area'].includes(c?.kind)||c.kind!==t.combat.kind||c.targetId!==x.targetId||!e||e.until!==x.until||e.cause!==x.cause||(x.cause==='exertion'?t.context.actorId!==a:(t.combat.kind==='area'?!t.combat.opponents.includes(a):t.combat.opponent!==a)||t.combat.tempo!=='heavy'||!impact?.hit||!impact.damage))throw Error('invalid combat recovery evidence');
}
export function prepareTempo(s,q,t,seconds){
 const c=t.combat,profile=tempoProfile(c.tempo);
 if(!profile)return null;
 if(seconds<profile.seconds||s.time>Number.MAX_SAFE_INTEGER-seconds-profile.recovery)return {reason:'combat-tempo'};
 return {tempo:c.tempo,recovery:profile.recovery};
}
export function exposedDefence(s,a,seconds){return activeRecovery(s,a,seconds)?3:feralRush(s,a)>seconds?2:0;}
export function commitTempo(s,q,p,harm){
 if(!p.tempo)return null;
 const recovery=[];
 const set=(a,duration,cause)=>{
  const actor=s.actors[a],until=s.time+duration,old=activeRecovery(s,a);
  if(old&&old.until>=until)return;
  actor.combatRecovery={until,cause,targetId:q.targetId,revision:s.revision,receipt:q.requestId};
  recovery.push({actorId:a,until,cause});
 };
 // A paid attack creates its opening even on an opposed miss.
 set(q.actorId,p.tempo.recovery,'exertion');
 // A heavy blow that actually reaches health may disrupt a standing guard and
 // stagger its target. Fully absorbed attacks never create this effect.
 const victim=s.actors[p.opponent],h=victim.living.health;
 const stagger=p.tempo.tempo==='heavy'&&h.hp>0&&-(harm?.hpDelta??0)>=Math.max(1,Math.ceil(h.maxHp/10));
 if(stagger){delete victim.combatGuard;set(p.opponent,4,'stagger');}
 return {tempo:p.tempo.tempo,targetId:q.targetId,recovery,...(stagger?{staggered:true}:{})};
}
export function recoveryView(s,a){const r=activeRecovery(s,a);return r?{combatRecovery:{until:r.until,remaining:r.until-s.time,cause:r.cause}}:{};}

// Direction for the trusted GM only. A duration is prose, never an input
// to a clock, a new event, a recovery award or an extension of an effect.
export const combatDirection=Object.freeze({
 preparation:'Read each NPC’s private combat preparation before staging contact. Account for missing arts in the person’s history. Distinguish an undeveloped idea from a trained response awaiting resources, a partner or permission.',
 pacing:'The GM chooses the fictional duration of the contest and which exchanges deserve detail. A single resolved action can settle a longer struggle. Do not add attacks to fill time or use action seconds as a fight timer.',
 choices:'Use the actual repertoire, including personal manifestations, and decide again after each consequence. Pause for the player’s decisions. Show only what the observer can know.',
 chronology:'Only committed world time governs expiry, recovery, reactions and deadlines. If a lull changes the world, resolve the actual passage after disengagement. Never wait through an active threat.'
});

// Read only signed changes that the action actually recorded. The spell,
// reinforcement, execution and reaction views often describe the same
// payment. The top-level actor delta already includes the spell and carrier.
// Separate incoming wards belong to the target on the impact receipt.
// A formation or threshold pays an ordinary rune use inside the cultivation
// receipt. The outer site identifies the working, not a second discharge.
function runePayment(r){
 const work=r.runicCultivation;
 return r.runeUse??work?.thresholdWork??work?.formationWork??work;
}
const formUses=new Set(['personal-blade-uses','soul-origin-uses','spatial-marker-uses','metamorphic-uses',
 'sacred-manifestation-uses','sacred-sanctification-uses','sacred-domain-uses','sacred-incarnation-uses']);
// An independent spirit commits its own ward. Its beneficiary is neither
// the source of the protection nor the owner of the spirit's payment.
const wardOwner=v=>v.covenantProtection?.independentWard?v.covenantProtection.spirit:v.covenantProtection?.protector??v.opponent;
function passageLedger(selected){
 const totals=new Map();
 function add(actor,resource,delta,owner){
  if(!selected.has(actor)||!Number.isSafeInteger(delta)||!delta)return;
  const key=JSON.stringify([actor,resource,owner]);
  if(!totals.has(key))totals.set(key,{actor,resource,...(owner?{owner}:{}),spent:0,recovered:0,net:0});
  const line=totals.get(key);
  const side=delta<0?'spent':'recovered';
  line[side]+=Math.abs(delta);
  if(!Number.isSafeInteger(line[side]))throw Error('combat resource overflow');
  line.net+=delta;
 }
 // Positive strain consumes available headroom. Keep that separate from
 // native energy paid, and record only signed changes, never a snapshot.
 function strain(a,kind,delta){
  if(Number.isSafeInteger(delta))add(a,kind+'-strain-headroom',-delta);
 }
 function record(a,r,impacts,biologicalCosts=[]){
  add(a,'mana',r.manaDelta);
  add(a,'stamina',r.staminaDelta);
  add(a,'vital',r.techniqueUse?.vitalDelta);
  add(a,'vital',r.cultivation?.vitalDelta);
  add(a,'vital',r.transmutation?.vitalDelta);
  add(a,'SU',r.soulUse?.suDelta);
  add(a,'SU',r.soulCultivation?.suDelta);
  add(a,'soul-essence',r.soulCultivation?.essenceDelta);
  add(a,'soul-coherence',r.soulUse?.coherenceDelta);
  add(a,'SRU',r.dimensional?.sruDelta);
  strain(a,'spatial',r.dimensional?.strainDelta);
  add(a,'GCU',r.transmutation?.gcuDelta);
  add(a,'metabolic',r.transmutation?.metabolicDelta);
  strain(a,'regulatory',r.transmutation?.strainDelta);
  add(a,'CRU',r.covenant?.cruDelta);
  strain(a,'covenant',r.covenant?.strainDelta);
  add(r.covenant?.recipient,'CRU',r.covenant?.transferred);
  if(r.mysticism)add(a,'sacred-charge',r.mysticism.chargeDelta??-r.mysticism.chargeSpent);
  // Execution records finite uses separately from energy, even on a miss.
  // Never infer them from a remaining balance or the mere presence of a form.
  const paid=r.combat?.execution?.expenditure??[];
  for(const x of paid)if(formUses.has(x.resource)){
   const source=x.owner==='actor'?undefined:x.owner,shared=x.resource.startsWith('sacred-');
   add(shared&&source?source:a,x.resource,-x.amount,shared?undefined:source);
  }
  if(!paid.some(x=>x.resource==='metamorphic-uses'))add(a,'metamorphic-uses',-r.transmutation?.formUses);
  if(!paid.some(x=>x.resource==='sacred-manifestation-uses'))add(a,'sacred-manifestation-uses',-r.mysticism?.manifestationUses);
  const rune=runePayment(r);
  if(rune){
   for(const x of rune.charges??[rune,rune.latticeSupply])if(x?.site){
    add(a,'runic-charge',x.chargeDelta,x.site);
    add(a,'runic-integrity',x.integrityDelta,x.site);
   }
   if(rune.donor){
    add(a,'runic-charge',rune.donorChargeDelta,rune.donor);
    add(a,'runic-integrity',rune.donorIntegrityDelta,rune.donor);
   }
  }
  const transfer=r.combat?.vitalTransfer;
  if(transfer){
   add(a,'vital',transfer.absorbed);
   add(r.combat.opponent,'vital',-transfer.drained);
  }
  for(const x of biologicalCosts){
   add(x.actor,'GCU',x.gcuDelta);
   add(x.actor,'metabolic',x.metabolicDelta);
   strain(x.actor,'regulatory',x.strainDelta);
  }
  for(const v of impacts){
   for(const screen of v.domainRefraction??[])add(screen.owner,'mana',-screen.manaSpent);
   add(v.opponent,'mana',-v.manaBarrier?.manaSpent);
   add(v.opponent,'SU',-v.spiritualWard?.suSpent);
   add(v.opponent,'SRU',v.dimensionalWard?.sruDelta);
   strain(v.opponent,'spatial',v.dimensionalWard?.strainDelta);
   const ward=v.covenantProtection,owner=wardOwner(v);
   add(owner,'CRU',-ward?.cruSpent);
   strain(owner,'covenant',ward?.strain);
   const field=v.sacredProtection;
   if(field?.absorbed>0&&int(field.remaining))add(field.owner,field.field==='sanctification'?'sacred-sanctification-uses':'sacred-domain-uses',-1);
  }
 }
 return {record,rows:()=>[...totals.values()]};
}

// A known design is not evidence that it appeared. Record activations,
// committed uses (including failed attempts) and actual defensive contact.
// Use the contemporary projection snapshot, never the current active slot.
function passageManifestations(out,selected,r,a,t,impacts){
 const emit=(actor,discipline,kind,subject,name,success=r.success,details={})=>{
  if(selected.has(actor)&&discipline)out.push({revision:r.revision,actor,discipline,kind,...(subject?{subject}:{}),...(name?{name}:{}),success,...details});
 };
 const art=r.personalExpression,blade=r.techniqueUse?.personalManifestation,raised=r.cultivation?.personalManifestation;
 const spell=r.spellUse,arc=r.arcaneCultivation,subject=t?.arcane?.subject;
 if(art)emit(a,art.discipline??art.system,'use',art.id??art.method,art.name,r.success,art.response?{response:art.response,...(r.success&&art.variation?{variation:structuredClone(art.variation)}:{})}:{});
 const natural=r.evolvedAbility;
 if(natural?.utility==='manifest')
  emit(natural.actor,'beast','manifest',natural.form,natural.name,r.success,{until:natural.until});
 const form=r.manifestationForm,binding=r.manifestationAccess;
 if(binding&&['sustain','draw','release'].includes(form?.kind)){
  // Only the committed selection and actual draws can be named. A failed
  // transition leaves the old form in place, without revealing alternatives.
  emit(a,binding.discipline,form.kind,binding.foundation,form.active?.name??form.ended??binding.name,r.success,
   form.drawn?{drawn:structuredClone(form.drawn)}:{});
 }
 if(r.cultivation?.kind==='raise-personal-blades')emit(a,'martial','raise',raised?.id??r.cultivation.subject,raised?.name);
 else if(['refine-personal-blades','develop-personal-blades','mature-personal-blades'].includes(r.cultivation?.kind))
  emit(a,'martial',r.cultivation.kind,raised?.id??r.cultivation.subject,raised?.name);
 if(blade)emit(a,'martial','use',blade.id??r.techniqueUse.technique,blade.name);
 if(['sustain-spell','raise-release','raise-domain','raise-world'].includes(arc?.kind)){
  const projection=arc.intermediate?.personalProjections?.[subject];
  emit(a,'arcane',arc.kind,subject,projection?.name??t?.arcane?.expression?.name);
 }
 // A learned application, a change in firing position and an actual
 // shot are distinct. A divided projection can also expire without firing.
 if(['develop-projection','develop-application'].includes(arc?.kind)){
  const lesson=arc.developedApplication;
  emit(a,'arcane',arc.kind,lesson?.parent??t?.arcane?.expression?.parent,lesson?.name,r.success,{spell:lesson?.spell??subject});
 }
 if(['evolve-release','evolve-domain','develop-domain-screen','sever-domain-screen','lower-domain-screen','mature-manifestation','guide-release-outlet','sever-release-outlet','restore-release-outlet','dismiss-release','dismiss-domain','dismiss-world'].includes(arc?.kind))
  emit(a,'arcane',arc.kind,t?.arcane?.expression?.foundation??subject,arc.domainScreen?.name??arc.maturedManifestation?.name);
 if(['divide-projection','guide-projection','coordinate-projection','dismiss-sustained','restore-projection-outlet','sever-projection','temper-projection'].includes(arc?.kind)){
  const guide=t?.arcane?.expression;
  const moved=arc.kind==='guide-projection'&&r.success&&guide;
  emit(a,'arcane',arc.kind,subject,arc.dividedProjection?.name??arc.intermediate?.personalProjections?.[subject]?.name,r.success,
    moved?{outlet:guide.outlet??0,position:{x:guide.x,y:guide.y}}:{});
 }
 if(spell&&(spell.personalProjection||spell.personalRelease||spell.personalDomain||spell.personalWorld||spell.manifestation||spell.sustained)){
  const relay=spell.relay;
  emit(a,'arcane',spell.personalProjection?'projection':spell.manifestation??'sustained',spell.personalProjection??spell.spell,undefined,r.success,
   {spell:spell.spell,...(relay?.origin?{outlet:relay.index,origin:{...relay.origin}}:{})});
 }
 const soul=r.soulCultivation,expression=t?.soul?.expression;
 if(['project-soul','incarnate-soul','split-soul','raise-soul-domain','raise-soul-ward','lower-soul-ward','manifest-soul-vessel','restore-soul-vessel'].includes(soul?.kind))
  emit(a,'soul',soul.kind,soul.identityVessel?.method??t?.soul?.subject,expression?.name);
 if(['manifest-soul-chorus','develop-soul-chorus','release-soul-chorus'].includes(soul?.kind))
  emit(a,'soul',soul.kind,soul.chorusRelease?.id??expression?.id,expression?.application?.name??expression?.name);
 if(r.soulUse&&t?.soulAccess?.form)emit(a,'soul',t.soulAccess.form,t.soulAccess.chorus,undefined,r.success,
  t.soulAccess.chorusApplication?{application:t.soulAccess.chorusApplication}:{});
 const work=r.runicCultivation,pattern=runePayment(r)?.personalManifestation;
 if(work?.thresholdWork||work?.formationWork||['develop-personal-lattice','evolve-personal-lattice','develop-lattice-reserve','raise-personal-lattice'].includes(work?.kind))
  emit(a,'runic',work.kind,work.site,pattern?.name);
 else if(r.runeUse&&pattern)emit(a,'runic','use',pattern.id,pattern.name);
 const space=r.dimensional,mark=space?.spatialMark??space?.disruptedMark??space?.dismissedMark;
 if(['manifest-spatial-mark','dismiss-spatial-mark','disrupt-spatial-mark','develop-spatial-mark'].includes(space?.kind))
  emit(a,'dimensional',space.kind,mark?.id??space.developedApplication?.foundation??t?.dimensional?.mark??(space.kind==='manifest-spatial-mark'?t?.dimensional?.expression?.id:t?.dimensional?.subject),
   space.developedApplication?.name??t?.dimensional?.expression?.name);
 if(space?.spatialExchange)emit(a,'dimensional','exchange',space.spatialExchange.id,undefined,r.success,
  {remaining:space.spatialExchange.remaining,...(space.spatialExchange.application?{application:space.spatialExchange.application}:{})});
 if(space?.pocketManifestation)emit(a,'dimensional',space.kind,space.pocketManifestation.method,space.pocketManifestation.name);
 const body=r.transmutation,design=body?.personalForm??body?.dismissedForm??body?.metamorphicRenewal,method=body?.formApplication??body?.developedApplication;
 if(['activate-metamorphosis','grow-renewal-form','dismiss-personal-form','develop-personal-form','use-personal-form','replace-organ','regrow-organ','metamorphic'].includes(body?.kind))
  emit(a,'transmutation',body.kind,design?.id??method?.foundation??t?.transmutation?.expression?.id??t?.transmutation?.subject,
   design?.name??method?.name??t?.transmutation?.expression?.name);
 const pact=r.covenant,guardian=pact?.guardian,passage=pact?.fieldEffect?.passage;
 if(guardian||pact&&t?.covenantUse?.guardian)emit(a,'covenant','guardian',guardian?.pact??t?.covenantUse?.pact,guardian?.name??t?.covenantUse?.guardian?.name,r.success,guardian?{remaining:guardian.remaining}:{});
 else if(pact?.dismissedGuardian)emit(a,'covenant',pact.kind,pact.dismissedGuardian);
 else if(pact?.manifestation)emit(a,'covenant',pact.kind,pact.pact,undefined,r.success,{mode:pact.manifestation});
 else if(passage)emit(a,'covenant',pact.kind,pact.fieldEffect.scope,passage.name);
 const sacred=r.mysticism,rite=sacred?.personalManifestation??sacred?.radiance??sacred?.personalBenediction;
 if(rite||['manifest','dismiss-manifestation','sanctify','establish-domain','incarnate','dismiss-incarnation','use-manifestation','use-sanctified','use-legate','use-domain','use-mandate','use-incarnation','use-sovereign','use-sanctum','use-concord','use-theophany'].includes(sacred?.kind))
  emit(a,'mysticism',sacred.kind,rite?.mission??rite?.site??t?.mysticism?.site??t?.mysticismUse?.site,rite?.name);
 for(const [discipline,x] of [['martial',r.techniqueUse],['arcane',spell],['soul',r.soulUse],['runic',r.runeUse],['dimensional',r.dimensional],['transmutation',r.transmutation],['covenant',r.covenant],['mysticism',r.mysticism]]){
  const f=x?.manifestationPresence?.foundation;
  if(f)emit(a,discipline,'presence',f);
 }
 const motion=r.combat?.manifestationMotion;
 if(motion)emit(a,motion.system,'motion',motion.foundation);
 for(const v of impacts){
  for(const screen of v.domainRefraction??[])if(screen.absorbed>0)
   emit(screen.owner,'arcane','defence',screen.foundation,screen.name,true,{absorbed:screen.absorbed});
  const p=v.intrinsicProtection,m=p?.manifestation;
  if(v.hit&&m&&p.absorbed>0)emit(v.opponent,p.system,'defence',m.foundation,undefined,true,
   m.extraAbsorbed===undefined?{}:{extraAbsorbed:m.extraAbsorbed});
  const organ=v.metamorphicRenewal,ward=v.covenantProtection,field=v.sacredProtection;
  if(organ)emit(v.opponent,'transmutation',organ.kind,organ.id,organ.name,true,{organ:organ.organ});
  if(ward?.manifestation&&ward.absorbed>0)emit(wardOwner(v),'covenant','defence',ward.pact??ward.scope,ward.manifestation,true,{absorbed:ward.absorbed});
  if(field?.absorbed>0)emit(field.owner,'mysticism','defence',field.site,undefined,true,{absorbed:field.absorbed,remaining:field.remaining});
 }
}

// Read the committed journal in revision order. Group the chosen stretch of
// the fight without issuing another action or fabricating intermediate hits.
// A response belongs with its initiating action, even when the latter was
// interrupted and its own final clock increment was zero.
export function combatPassages(s,actors,request){
 const shape=(v,keys)=>v&&typeof v==='object'&&!Array.isArray(v)&&Object.keys(v).every(k=>keys.includes(k));
 const invalid=()=>{throw Error('invalid combat pacing');};
 if(!shape(request,['afterRevision','beats'])||!int(request.afterRevision,0,s.revision-1)||!Array.isArray(request.beats)||!request.beats.length)return invalid();
 let cursor=request.afterRevision;
 const boundaries=new Set([cursor]);
 for(const b of request.beats){
  if(!shape(b,['throughRevision','duration'])||!int(b.throughRevision,cursor+1,s.revision)||typeof b.duration!=='string'||!b.duration.trim()||b.duration.length>160)return invalid();
  boundaries.add(cursor=b.throughRevision);
 }
 const rows=[];
 for(const h of Object.values(s.history)){
  const r=h.result;
  if(r.revision<=request.afterRevision)continue;
  const exchange=r.combat?.exchange??r.nativeExchange;
  if(exchange){
   const count=exchange.reactions?.length??1;
   for(let i=1;i<=count;i++)if(boundaries.has(r.revision-i))return invalid();
  }
  if(r.revision<=cursor)rows.push(h);
 }
 rows.sort((a,b)=>a.result.revision-b.result.revision);
 if(rows.length!==cursor-request.afterRevision)return invalid();
 // Older native preparations may have a shared target and no private
 // actor reference. Fall back to the NPC’s own matching memory only.
 const selected=new Set(actors),participants=new Map();
 for(const id of selected)for(const e of s.actors[id]?.agency?.memory??[])
  if(e.actorId===id&&e.revision>request.afterRevision&&e.revision<=cursor)participants.set(e.revision,e);
 let index=0,worldSeconds=0;
 cursor=request.afterRevision;
 const beats=request.beats.map(({throughRevision,duration})=>{
  const afterRevision=cursor,actions=[],turningPoints=[];
  const byActor=new Map(),byMethod=new Map(),ledger=passageLedger(selected),manifestations=[],contacts=[];
  while(cursor<throughRevision){
   const {result:r,personalArt,encounterAction,biologicalCosts}=rows[index++],elapsed=r.concurrent?.worldElapsed??r.elapsed;
   cursor++;
   if(r.status!=='committed'||r.revision!==cursor||!int(elapsed)||!int(worldSeconds+elapsed))return invalid();
   worldSeconds+=elapsed;
   const c=r.combat,npc=encounterAction??r.npcAction;
   const native=npc?.intent?.startsWith('cultivate-')?npc.intent.slice(10):null;
   const form=['sustain','draw','release'].includes(r.manifestationForm?.kind)?r.manifestationForm:null;
   const t=s.targets[npc?.targetId??c?.targetId??r.personalExpression?.targetId??form?.targetId],memory=participants.get(cursor);
   const guardian=t?.covenantUse?.guardian||r.covenant?.guardian;
   const withdrawal=encounterAction?.retreat&&r.movement;
   const care=encounterAction?.intent==='treat'&&r.health,request=encounterAction?.intent==='request-care'&&r.social;
   // Natural releases and recovery have their own receipts. They can
   // decide the encounter without producing an ordinary attack.
   const natural=r.evolvedAbility;
   if(!c&&!natural&&!r.nativeExchange&&!native&&!r.personalExpression&&!form&&!guardian&&!withdrawal&&!care&&!request)continue;
   const actor=encounterAction?.actorId??c?.actorId??natural?.actor??personalArt?.owner??r.personalExpression?.actorId??r.spellUse?.actorId??t?.context?.actorId??(npc&&memory?.targetId===npc.targetId?memory.actorId:undefined);
   const impacts=c?.impacts??(c?.opponent?[c]:[]);
   const involved=v=>selected.has(v.opponent)||selected.has(wardOwner(v))||
    selected.has(v.sacredProtection?.owner)||v.domainRefraction?.some(x=>selected.has(x.owner));
   if(!selected.has(actor)&&!selected.has(care?.patientId??request?.npcId)&&!impacts.some(involved)&&!selected.has(r.nativeExchange?.reaction?.actorId))continue;
   ledger.record(actor,r,impacts,biologicalCosts);
   passageManifestations(manifestations,selected,r,actor,t,impacts);
   const kind=withdrawal?'withdrawal':care?'treat':request?'request-care':c?.kind??natural?.utility??t?.[native]?.kind??form?.kind??(guardian?'form-guardian':'preparation');
   const technique=r.techniqueUse?.technique,spell=r.spellUse?.spell??(native==='arcane'?t?.arcane?.subject:undefined);
   const method=r.personalExpression?.name??r.manifestationAccess?.name??natural?.name??s.martialTechniques?.[technique]?.name??s.arcaneSpells?.[spell]?.name??technique??spell??c?.mode??t?.context?.description??t?.[native]?.subject;
   const investment=c?.execution?.investment??1;
   const patient=care?.patientId??request?.npcId;
   // Two techniques of a single expression may cost the same yet do
   // different things. Preserve the selected motion in its own account.
   const application=selected.has(actor)?r.personalExpression?.application:undefined;
   const key=JSON.stringify([actor,kind,method,c?.opponent,investment,patient,withdrawal?.to,application]);
   if(!byActor.has(key)){
    const summary={...(actor?{actor}:{}),kind,...(method?{method}:{}),...(c?.opponent?{opponent:c.opponent}:{}),first:r.revision,attempts:0,successes:0};
    if(application)summary.application=application;
    if(patient)summary.patient=patient;
    if(withdrawal)summary.to=withdrawal.to;
    if(investment>1)summary.investment=investment;
    byActor.set(key,summary);actions.push(summary);
    if(selected.has(actor))byMethod.set(summary,passageLedger(new Set([actor])));
   }
   const summary=byActor.get(key);
   // Own payments only. Incoming wards belong in the holder's total,
   // never in the attack method's price (even in a multi-target area).
   byMethod.get(summary)?.record(actor,r,[]);
   summary.attempts++;summary.successes+=r.success?1:0;summary.last=r.revision;
   const mark=(event,who)=>turningPoints.push({revision:r.revision,event,...(who?{actor:who}:{})});
   if(c?.exchange?.simultaneous)mark('simultaneous');
   if(c?.interrupted||r.nativeExchange?.interrupted)mark('interrupted',actor);
   if(c?.kind==='control'&&c.established)turningPoints.push({revision:r.revision,event:c.mode,actor,opponent:c.opponent,...(c.acceptedSurrender?{acceptedSurrender:true}:{})});
   if(withdrawal&&r.success)mark('withdrawal',actor);
   const healed=c?.kind==='recover'?c.hpGain:natural?.utility==='rest'?r.health?.hpDelta:0;
   if(selected.has(actor)&&int(healed,1))
    turningPoints.push({revision:r.revision,event:'recovered',actor,hpDelta:healed});
   if(request)mark('care-'+request.outcome,patient);
   if(care&&r.success)turningPoints.push({revision:r.revision,event:'treated',actor,patient,hpDelta:care.hpDelta,...(care.treatedInjury?{treatedInjury:care.treatedInjury}:{})});
   if(c?.kind==='reinforce'&&c.established)mark('reinforced',actor);
   if(c?.manifestationClash)mark('manifestation-clash');
   for(const v of impacts){
    // Keep direct contacts distinct from movement, collateral or a
    // second copy of an exchange's reaction. Report actual damage only.
    if(['strike','area'].includes(c?.kind)&&typeof v.hit==='boolean'&&v.opponent&&
       (selected.has(actor)||selected.has(v.opponent))){
     const contact={revision:r.revision,...(actor?{actor}:{}),opponent:v.opponent,...(method?{method}:{}),hit:v.hit};
     if(application)contact.application=application;
     // Keep the link between two independently settled attacks. Do not
     // add either payment again or disclose helpers outside this group.
     const follow=r.npcAction?.follow,support=v.coordination;
     if(follow&&selected.has(actor)&&selected.has(follow.ally))
      contact.follow={ally:follow.ally,revision:follow.revision};
     if(support?.cover&&selected.has(support.cover))contact.cover={actor:support.cover,absorbed:support.absorbed??0};
     if(support?.opening&&selected.has(support.opening))contact.opening=support.opening;
     if(c.combination)contact.combination={from:c.combination.from,mode:c.combination.mode,step:c.combination.step};
     if(int(v.damage))contact.damage=v.damage;
     if(v.contact)Object.assign(contact,{distance:v.contact.distance,reach:v.contact.reach});
     if(c.interrupted)contact.interrupted=c.interrupted;
     if(v.guard)contact.guard=v.guard;
     // A declared guard, an intercepted attack and protection supplied
     // by another actor are three different facts. Keep the actual
     // absorption on the contact without adding any of it to damage.
     if(selected.has(v.opponent)&&v.counter?.absorbed>0)contact.counterAbsorbed=v.counter.absorbed;
     if(v.incapacitated)contact.incapacitated=true;
     if(v.fatal)contact.fatal=true;
     contacts.push(contact);
    }
    if(v.injury)mark('injured',v.opponent);
    if(v.staggered)mark('staggered',v.opponent);
    if(v.fatal||v.incapacitated)mark(v.fatal?'killed':'incapacitated',v.opponent);
    if(v.reflection?.incapacitated)mark('incapacitated',actor);
   }
  }
  if(!actions.length)return invalid();
  for(const [action,book] of byMethod){
   const costs=book.rows().filter(x=>x.spent>0).map(({resource,spent,owner})=>({resource,spent,...(owner?{owner}:{})}));
   if(costs.length)action.spent=costs;
  }
  return {afterRevision,throughRevision,narrativeDuration:duration.trim(),actions,turningPoints,resources:ledger.rows(),manifestations,contacts};
 });
 return {beats,mechanics:{worldSeconds,afterRevision:request.afterRevision,throughRevision:cursor}};
}
