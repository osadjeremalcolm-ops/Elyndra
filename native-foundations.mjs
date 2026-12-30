// Read the same definition the native planner uses. These are soft foundations
// only. The discipline still owns attunement, instruction, proof, consent,
// manifestation, expenditure and every other condition for the action.
function profile(system,phase,subject,complexity,specialty,skill,quality){
 const requirements=complexity===1
  ?{supporting:{resources:{[specialty]:2}}}
  :{recommended:{resources:{[specialty]:complexity-1},...(complexity===3?{quality}:{})},
    supporting:{skills:{[skill]:complexity}}};
 return {system,phase,subject,complexity,requirements};
}

function martial(s,t){
 const k=t.martial?.kind;
 const phase=t.martialUse||k==='raise-personal-blades'?'use':k==='prove-technique'?'prove':
  ['study-technique','refine-personal-blades','develop-personal-blades','mature-personal-blades'].includes(k)?'learn':null;
 if(!phase)return;
 const subject=t.martialUse?.technique??t.martial?.subject,p=s.martialTechniques?.[subject];
 if(!p)return;
 const n=p.pathways.length;
 const tier=p.bladeConcept||p.bodyForm||p.vitalCost>=12||n>=4?3:p.sea||n>=2?2:1;
 const physical=p.applications.some(k=>['strike','kick','punch','thrust','reinforcement'].includes(k));
 const primary=p.bodyForm||p.applications.includes('reinforcement')?'reinforcement':p.personalBlade?'control':'circulation';
 const result=profile('martial',phase,subject,tier,primary,physical?'footwork':'concentration',{density:115});
 if(tier>1&&physical)result.requirements.recommended.skills={balance:tier-1};
 return result;
}

function arcane(s,t){
 const k=t.arcane?.kind;
 const phase=t.arcaneUse||['sustain-spell','guide-projection','coordinate-projection','divide-projection'].includes(k)?'use':
  k==='prove-spell'?'prove':
  ['weave-spell','practice-spell','refine-spell','temper-projection','develop-projection'].includes(k)?'learn':null;
 if(!phase)return;
 const subject=t.arcaneUse?.spell??t.arcane?.subject,p=s.arcaneSpells?.[subject];
 if(!p)return;
 const principles=s.arcaneLaws?.[p.law]?.principles;
 let essences=0,minimum=0;
 for(const id of p.components){
  const part=principles?.[id];
  if(part?.kind==='essence')essences++;
  minimum=Math.max(minimum,part?.minimum??0);
 }
 const parallel=essences>1||p.sustained;
 const tier=minimum>=7||essences>=3||p.components.length>=5||p.evolves?3:parallel||minimum>=3||p.components.length>2?2:1;
 return profile('arcane',phase,subject,tier,parallel?'parallel':'weaving','magical-theory',{purity:70});
}

function runic(s,t){
 const k=t.runic?.kind,phase=t.runicUse||k==='inscribe-personal-threshold'?'use':k==='inscribe'?'prove':
  ['draft-pattern','practice-pattern'].includes(k)?'learn':null;
 if(!phase)return;
 const subject=phase==='learn'?t.runic.subject:s.runicSites?.[t.runicUse?.site??t.runic?.subject]?.pattern;
 const p=s.runicPatterns?.[subject];
 if(!p)return;
 const glyphs=s.runicLaws?.[p.law]?.glyphs;
 let roots=0,minimum=0;
 for(const id of p.glyphs){
  const g=glyphs?.[id];
  if(g?.kind==='root')roots++;
  minimum=Math.max(minimum,g?.minimum??0);
 }
 const tier=roots>=3||minimum>=6||p.evolves||p.glyphs.length>=4?3:minimum>=2||p.glyphs.length>=2||p.core||p.adapted?2:1;
 const primary=phase==='use'?'activation':roots>1||p.adapted?'harmonisation':'inscription';
 return profile('runic',phase,subject,tier,primary,'observation',{purity:70});
}

// An original method and a student's personal demonstration share the proof
// fact. A standalone application carries its method in the validated request,
// a composed combat action in its required proof, and a pact in its own field.
function method(t,q,kind,signature){
 const id=t.covenantUse?.method??q?.inputs?.[kind+'MethodApplication'];
 // An unnamed application still gets its default difficulty. Never let a
 // rule authored for one task become a mandatory gate on all observations.
 if(!signature&&!id)return ['use'];
 const prefix='fact-original-'+kind+'-';
 const proof=k=>k.startsWith(prefix)&&/^[a-f0-9]{32}-proven$/.test(k.slice(prefix.length));
 const earned=t.context?.successFacts?.find(proof);
 if(earned)return ['prove',earned.slice(5,-7)];
 return ['use',id??t.context?.requiresKnowledge?.findLast(proof)?.slice(5,-7)];
}

function covenant(t,q,p,draft){
 if(!p.mode&&p.pact)return profile('covenant','use',undefined,1,'harmony');
 if(!['cooperative','projection','embodiment','network'].includes(p.mode))return;
 const [phase,id]=draft?['learn',draft]:method(t,q,'covenant',p.method);
 const tier=p.mode==='network'||p.mode==='embodiment'||p.focus===3?3:p.mode==='projection'||p.guardian||p.focus===2?2:1;
 const primary=p.mode==='cooperative'?'synchronisation':p.mode==='network'?'harmony':'communion';
 return profile('covenant',phase,id,tier,primary,'insight',{purity:70});
}

// No prose matching or search through the campaign history. Unrelated tasks,
// stage advancement, recovery, patron and spirit decisions have no template.
function classify(s,actorId,t,q){
 if(t.martialUse||t.martial)return martial(s,t);
 if(t.arcaneUse||t.arcane)return arcane(s,t);
 if(t.runicUse||t.runic)return runic(s,t);
 // Some methods are applied through a discipline's specialised actions
 // rather than a contextual use. They refer directly to the proven manual.
 if(t.soul&&['manifest-soul-vessel','restore-soul-vessel','restore-personal-identity'].includes(t.soul.kind)){
  const id=t.soul.subject,p=s.targets?.[id+'-prove']?.soulAccess;
  if(p)return profile('soul','use',id,3,p.form==='split'?'division':'cohesion','concentration',{purity:70});
 }
 if(t.dimensional){
  const id=t.dimensional.method??t.dimensional.expression?.method;
  if(id&&s.targets?.[id+'-prove']?.dimensionalUse)
   return profile('dimensional','use',id,3,'anchoring','perception',{density:115});
 }
 if(t.transmutation){
  const p=t.transmutation;
  if(p.kind==='restore-habitat'&&s.targets?.[p.method+'-prove']?.transmutationUse)
   return profile('transmutation','use',p.method,3,'adaptation','healing',{purity:70});
  // Personal form application ids are local to a specific living form.
  if(['develop-personal-form','use-personal-form'].includes(p.kind))
   return profile('transmutation',p.kind==='develop-personal-form'?'learn':'use',undefined,3,'adaptation','healing',{purity:70});
 }
 if(t.soulAccess){
  const p=t.soulAccess,[phase,id]=method(t,q,'soul',p.focus);
  const tier=p.form||p.minimum>=9||p.focus?.length>=3?3:p.focus||p.minimum>=3?2:1;
  const primary=p.form==='split'?'division':p.form?'cohesion':p.focus?'pressure':'resonance';
  return profile('soul',phase,id,tier,primary,'concentration',{purity:70});
 }
 if(t.dimensionalUse){
  const p=t.dimensionalUse,[phase,id]=method(t,q,'spatial',p.routing);
  const tier=p.application==='fold'||p.routing?.length>=3?3:p.application==='weave'||p.routing?2:1;
  return profile('dimensional',phase,id,tier,p.application==='orient'?'coordinates':'anchoring','perception',{density:115});
 }
 if(t.transmutationUse){
  const p=t.transmutationUse,[phase,id]=method(t,q,'genesis',p.coupling);
  const tier=p.application==='metamorphic'?3:p.coupling||p.application==='cellular'?2:1;
  const primary=tier===3?'adaptation':p.application==='cellular'?'cellular':'metabolism';
  return profile('transmutation',phase,id,tier,primary,'healing',{purity:70});
 }
 if(t.covenantUse)return covenant(t,q,t.covenantUse);
 if(t.mysticismUse){
  const p=t.mysticismUse;
  if(p.personal)return profile('mysticism','use',undefined,p.personal.focus,'consecration','insight',{purity:70});
  if(!p.mode||['sanctified','domain','sanctum'].includes(p.mode))return;
  const [phase,id]=method(t,q,'mystic',p.focus);
  const tier=p.mode==='manifestation'&&!p.embodiment?p.focus??1:p.mode==='legate'?2:3;
  return profile('mysticism',phase,id,tier,p.focus?'concentration':p.mode==='manifestation'?'channeling':'invocation','concentration',{purity:70});
 }
 // The pact design is a separate, non-magical draft before any spirit is
 // asked for permission. Require the corresponding native prototype.
 const fact=t.context?.successFacts?.[0];
 if(fact&&/^fact-original-covenant-[a-f0-9]{32}$/.test(fact)){
  const id=fact.slice(5),prototype=s.targets?.[id+'-prove'];
  if(prototype?.covenantUse?.method===id&&prototype.context?.actorId===actorId)
   return covenant(t,q,prototype.covenantUse,id);
 }
}

// A demanding application can draw on one relevant handling quality. These
// are check thresholds only. Reserve size, recharge, delivery and strain
// remain native quantities. Precision cannot hide an unstable architecture.
export function nativeFoundations(s,actorId,t,q){
 const p=classify(s,actorId,t,q);
 if(!p||p.phase!=='use'||p.complexity===1)return p;
 const work=t[p.system]?.kind;
 const sustained=work==='sustain-spell'||work?.startsWith('restore-');
 const quality=sustained?{recovery:110}:
  p.system==='covenant'||p.system==='mysticism'?{affinity:75}:
  t.combat?{potency:110}:{throughput:112};
 p.requirements.supporting.quality=quality;
 (p.requirements.recommended.quality??={}).stability=50;
 return p;
}
