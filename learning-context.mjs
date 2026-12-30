// Read-only directions for the GM. The native planners, ordinary checks,
// professions and journal remain the only owners of practice and its cost.
import {practiceCondition} from './practice-recovery.mjs';
import {mortalDisciplines} from './world-inheritance.mjs';
import {isNativePreparation} from './native-development.mjs';
import {pursuitContext} from './pursuit-learning.mjs';
import {ordinarySkillNames,ordinarySkillView,personalLessons} from './contextual-checks.mjs';
import {professionalTechniques} from './professions.mjs';
import {culturalRecord,localTraditions} from './cultural-life.mjs';
import {restrictedTitle} from './families.mjs';
import {ordinaryTier,skillStage} from './skill-practice.mjs';
import {fightingStyleView,fightingSources} from './fighting-styles.mjs';
import {resourceSkills} from './resource-mastery.mjs';
import {resourceView} from './technique-requirements.mjs';
import {localSource} from './world-source.mjs';

// A subject hint is useful for an explicit request for teaching ideas.
// Don't choose an exercise for the GM after seeing a practice receipt.
const paths={
 martial:[/\b(martial|footwork|flesh tempering|vital force|vital energy|sparring|standing root|unarmed combat)\b/i,
  'Cultivated force, embodiment and the practitioner’s own style.'],
 arcane:[/\b(arcane|spells?|spellcraft|spellcasting|mana)\b/i,
  'Principles, spellcraft and the caster’s tradition.'],
 soul:[/\b(soul|soulcraft|soul resonance)\b/i,
  'Spiritual perception, resonance and memory.'],
 runic:[/\b(runic|runes?|glyphs?)\b/i,
  'Glyph, pattern and the material that bears it.'],
 dimensional:[/\b(dimensional|spatial|apertures?|portals?)\b/i,
  'Distance, passage and what can survive the crossing.'],
 transmutation:[/\b(transmutation|genesis control|transmuting)\b/i,
  'Living traits and the body’s ability to regulate a change.'],
 covenant:[/\b(covenant|spirit pact|spirit bond)\b/i,
  'Independent spirits, their interests and the terms of a bond.'],
 mysticism:[/\b(mysticism|liturgy|consecration|sacred rite)\b/i,
  'Liturgy, local observance and a patron’s own will.']
};
const lesson=/\b(?:practi[cs](?:e[sd]?|ing)|train(?:s|ed|ing)?|learn(?:s|t|ed|ing)?|teach(?:es|ing|ers?)?|taught|instruct(?:ion|or|ed|ing)|lessons?|students?|pupils?|drills?|spar(?:ring)?|exercises?|apprentice\w*|mentor(?:ship|ing)?|stud(?:y|ying|ied|ies)|tutor(?:ing)?|manuals?|research(?:ed|ing)?|experiment(?:s|ed|ing|ation)?|workmanship|copying|rehears\w*|cultivat\w*|conditioning|demonstrat\w*|try again|show me how)\b/i;
const profile=/\b(?:biography|personal profile|outlook|temperament|upbringing|raised (?:by|in|among)|grew up|former|prefers?|habit|impatient|insists?|by trade|self taught|learns? best|tends to)\b/i;
const tradition=/\b(?:tradition\w*|customs?|teaching style|apprentices usually|by convention|(?:school|lineage|guild|college|monastery|workshop|household|academy|temple|clan) (?:teaches|holds|expects|requires|favours))\b/i;
const verbal=/\b(?:predict\w*|compar\w*|explain\w*|what did|what would|reported|described|wants to know|hypothes\w*)\b/i;
const intuit=/\b(?:intuit\w*|instinct\w*|hunch|gut feeling|reminds? me|draw on|piece together|get a feel for|make sense of)\b/i;
const tokens=text=>text.normalize('NFC').toLowerCase().match(/[\p{L}\p{N}\p{M}]+/gu)??[];
const phrase=text=>' '+tokens(text).join(' ')+' ';
const key=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!Object.hasOwn(Object.prototype,x);
const byScore=(a,b)=>b.score-a.score||b.f.revision-a.f.revision||a.f.id.localeCompare(b.f.id);

// Only the viewpoint actor's own methods may trigger a lookup. A teacher's
// private library, a similar name or an earlier edition cannot prove a move.
const handling=/\b(?:aether|vital energy|vital force|mana|circulation|resource quality|energy density|purity|techniques?|proficiency|mastery)\b/i;
// A longer label can contain a complete skill name from another path.
const labels=Object.entries(resourceSkills).flatMap(([system,skills])=>
 Object.values(skills).map(name=>[system,phrase(name)])).sort((a,b)=>b[1].length-a[1].length);
function mentionedMethods(s,viewer,text,all){
 const matches=new Map();
 if(!text.trim()&&!all)return matches;
 for(const fact of s.actors[viewer].knowledge){
  const m=s.world?.facts[fact]?.method;
  if(m?.kind!=='fighting')continue;
  const moves=m.moves.filter(x=>text.includes(phrase(x.name))).map(x=>x.id);
  if(moves.length||all||text.includes(phrase(m.name)))matches.set(fact,moves);
 }
 return matches;
}
function movementEvidence(s,viewer,matches,skills,disciplines){
 if(!matches.size)return [];
 const styles=fightingStyleView(s,viewer,matches).fightingStyles;
 const moves=[];
 for(const style of styles){
  for(const x of style.moves){
   const {move,name,skill,system,stage,practice,contacts,foundation:f}=x;
   const row={fact:style.fact,style:style.name,move,name,skill,stage,practice,contacts,...(system?{system}:{})};
   if(f)row.foundation={ready:f.ready,modifier:f.modifier,requirements:f.rows.map(r=>({
    role:r.role,kind:r.kind,key:r.key,current:r.currentStage??r.current,minimum:r.minimumStage??r.minimum,met:r.met
   }))};
   moves.push(row);
  }
 }
 for(const x of moves){
  skills.add(x.skill);
  if(x.system)disciplines.add(x.system);
  for(const r of x.foundation?.requirements??[])if(r.kind==='skills')skills.add(r.key);
 }
 return moves;
}

// A private projection of settled evidence. Keep eligibility, personal
// proof and usable flow distinct. Only the action planner can quote a use.
function foundations(s,viewer,disciplines,moves,records,ambient){
 const ordinary=records?.map(({skill,practice,next})=>{
  const tier=ordinaryTier(practice);
  return {skill,stage:skillStage(tier),practice,next,nextStage:skillStage(tier+1)??null};
 });
 const profiles=disciplines.size?resourceView(s,viewer).resourceMastery??[]:[];
 const resources=[...disciplines].map(system=>{
  const p=profiles.find(x=>x.system===system);
  if(!p)return {system,active:false};
  return {system,active:true,quality:p.quality,energy:p.energy,skills:Object.values(p.skills).map(x=>({
   skill:x.skill,label:x.label,stage:x.stage,practice:x.practice,next:x.next,nextStage:x.nextStage,routineRate:x.routineRate,
   ...(x.historical?{historical:x.historical,estimated:x.estimated===true}:{}),
   ...(x.demonstrated?{demonstratedStage:x.demonstratedStage,practiceStage:x.practiceStage}:{})
  }))};
 });
 const source=ambient||resources.length?localSource(s,s.actors[viewer].location):{};
 if(!ordinary?.length&&!moves.length&&!resources.length&&!source.worldSource)return;
 return {...source,...(ordinary?.length?{ordinary}:{}),...(moves.length?{moves}:{}),...(resources.length?{resources}:{})};
}

function request(x){
 if(x===undefined||typeof x==='boolean')return {};
 if(!x||typeof x!=='object'||Array.isArray(x)||!Object.keys(x).length||
    Object.entries(x).some(([k,v])=>!['discipline','skill','profession'].includes(k)||!key(v)||
     k==='discipline'&&!mortalDisciplines.includes(v)))throw Error('invalid learning focus');
 return x;
}

// Older work receipts without an actor can be attributed only inside their own player batch.
// Historical native training and checks must name their own participant.
function practiceSubjects(viewer,entries,playerSteps){
 const disciplines=new Set(),skills=new Set(),professions=new Set(),actions=[],preparation=new Map(),learned=new Set();
 for(const {result:r,encounterAction:q,resistance,energyUse} of entries){
  if(r.status!=='committed')continue;
  if(energyUse?.actorId===viewer)disciplines.add(energyUse.system);
  if(r.pursuit?.actorId===viewer)disciplines.add(r.pursuit.discipline);
  const check=r.check?.actorId===viewer?r.check:resistance?.actorId===viewer?resistance:null;
  if(check&&check===r.check&&r.success&&r.discovery?.learned?.length){
   skills.add(check.skill);
   for(const id of r.discovery.learned)learned.add(id);
  }
  // Routine work may take time or uncover a record without having been
  // a test. Do not turn that time into another lesson on reload.
  if(check&&r.roll!==null){
   skills.add(check.skill);
   const outcome=check===r.check?check.outcome:({loss:'win',win:'loss',tie:'tie'})[r.check.outcome];
   actions.push({revision:r.revision,skill:check.skill,outcome,...(check.insight?{applied:check.insight}:{})});
  }
  if(q?.actorId===viewer&&q.intent.startsWith('cultivate-')){
   const d=q.intent.slice(10);
   const field=({martial:'cultivation',soul:'soulCultivation',arcane:'arcaneCultivation',runic:'runicCultivation'})[d]??d;
   if(mortalDisciplines.includes(d)&&(isNativePreparation(d,r[field]?.kind)||r.resourceFocus?.system===d||r.resourcePromotion?.system===d)){
    disciplines.add(d);
    preparation.set(d,{revision:r.revision,kind:r[field].kind,success:r.success});
   }
  }
  // Research names its own practitioner, even outside a player batch.
  // An NPC's experiment cannot be evidence of the viewer's practice.
  const study=r.discovery?.practice;
  if(study?.actorId===viewer){
   professions.add(study.profession);
   for(const k of Object.keys(study.mastery??{}))skills.add(k);
   if(r.success)for(const id of r.discovery.learned??[])learned.add(id);
  }
  const job=r.occupation;
  if(job?.actorId===viewer||playerSteps&&job&&!job.actorId){
   if(job.profession&&(job.mentorship||job.mastery||job.skill||job.qualification||job.technique))professions.add(job.profession);
   if(job.skill)skills.add(job.skill);
   if(job.technique)skills.add(job.technique.skill);
   for(const k of Object.keys(job.mastery??{}))skills.add(k);
  }
  if(!playerSteps)continue;
  // Contextual attempts can also exercise a native art.
  if(r.martialConditioning?.trainingDelta||r.martialMastery)disciplines.add('martial');
  if(r.spiritualInsight?.gain)disciplines.add('soul');
  if(r.formulaInsight)disciplines.add('arcane');
  if(r.glyphInsight)disciplines.add('runic');
  for(const work of [r.inventory,r.health]){
   for(const k of Object.keys(work?.mastery??{}))skills.add(k);
  }
 }
 return {disciplines,skills,professions,actions,preparation,learned};
}

// Find a possible analogy *before* assigning a check. Use the same strict
// attribution as a check's insight, never just a word in an NPC account.
// A different field may share the problem without sharing the solution.
function connections(s,viewer,rows,actions,skills,include){
 if(!rows.length)return [];
 const learned=personalLessons(s,viewer),origins=new Map();
 for(const {result:r} of Object.values(s.history)){
  if(r.check?.actorId===viewer&&r.discovery?.learned?.length)origins.set(r.revision,r.check.skill);
 }
 const fresh=new Set(actions.map(x=>x.revision));
 const candidates=[];
 for(const {f,shared,paired,direct} of rows){
  const revision=learned.get(f.id);
  if(!revision||fresh.has(revision))continue;
  const skill=origins.get(revision);
  candidates.push({f,revision,skill,shared,score:shared.length+4*paired+direct*5});
 }
 const [first,...rest]=candidates.sort(byScore);
 if(!first)return [];
 const other=rest.find(r=>r.skill&&r.skill!==first.skill&&!skills.has(r.skill)&&
   r.shared.some(word=>!first.shared.includes(word)))??rest.find(r=>r.shared.some(word=>!first.shared.includes(word)));
 return [first,other].filter(Boolean).map(({f,revision,skill,shared})=>{
  include(f);
  return {fact:f.id,revision,...(skill?{skill}:{}),shared:shared.slice(0,4)};
 });
}

// A reply can follow an observation, a sketch and an answer at exactly the
// same clock time. Keep the witnessed exchange together across a reload.
const reply=/^(?:yes|yh|yeah|again|continue|ready|repeat|try it|try again|do it|same again|go on|how|why|what happened|how so|what about (?:that|it|him|her|them))$/i;
const filler=new Set(('that with from this after their before they have when what then there were would about still only himself herself '+
 'thing again said asked into some other will them which been while where than also more made make does over under could first second '+
 'through called during already next practice training learned private notes know feel same together further against left right home '+
 'instead across moving compare movement question personal working earlier later possible moment without whether show single separately').split(' '));

// These are possibilities tied to the actual account, never stored traits.
// Keep one person's approach separate from a pupil's or a whole community's.
function possibility(text){
 if(/\b(?:caravan|guard|veteran|campaigns?|battlefield|porter|courier|sailor)\b/i.test(text))
  return 'An old danger or an awkward load could explain which small habit matters to this person.';
 if(/\b(?:competitive|rival\w*|wager\w*|tournament\w*|contests?)\b/i.test(text))
  return 'A wager, public challenge or watching a rival may matter more here than praise.';
 if(/\b(?:playful|teasing|games?|mischief|jokes?)\b/i.test(text))
  return 'A joke or a game might reveal something a formal demonstration missed.';
 if(/\b(?:craft\w*|tools?|smith|artisan|workshop|journeyman)\b/i.test(text))
  return 'A tool in use, a customer’s objection or a repair could bring out the person’s working habits.';
 if(/\b(?:ritual|vows?|shrine|liturgy|hymn|temple)\b/i.test(text))
  return 'Consider who observes the rite, who disagrees and what may be shown to a stranger.';
 if(/\b(?:scholar|copyist|manuscripts?|texts?|translations?)\b/i.test(text))
  return 'Two copies, a missing line or a disputed reading may suit this person.';
 if(/\b(?:silent|quiet|imitation|watches|gesture|wordless)\b/i.test(text))
  return 'A brief gesture or a chance to watch may be enough.';
}

// The supplied pool is the complete visibility boundary. This function
// returns pointers into the caller's ordinary recall, never a second archive.
export function learningContext(s,viewer,{selection,people,known,focus,recent,practice,include}){
 if(selection.learning===false)return;
 const hint=request(selection.learning),actor=s.actors[viewer];
 const explicit=!!selection.learning||selection.scene==='training';
 const current=recent[0],line=focus.join(' '),at=recent.filter(f=>f.sceneAt===s.time);
 const beat=at.length?recent.filter(f=>f.sceneAt===s.time||at.some(x=>x.revision===f.revision)):[];
 const references=tokens(line).filter(w=>w.length>=4&&!filler.has(w));
 const wordsHere=new Set(beat.flatMap(f=>tokens(f.text)));
 const refersBack=/\b(?:this|that|she|he|it|him|her|they|them|their)\b/i.test(line)&&
  (intuit.test(line)||/\b(?:how|why|could|did|would|what)\b/i.test(line)&&
   (!references.length||references.some(w=>wordsHere.has(w))));
 const continuing=!line||reply.test(phrase(line).trim())||
  refersBack||current&&focus.every(t=>[current,...beat].some(f=>phrase(f.text).includes(phrase(t))));
 const resume=continuing&&!Object.keys(hint).length&&current&&(current.sceneAt===s.time||current.sceneAt===undefined);
 const topic=resume?[line,...(beat.includes(current)?beat:[current]).map(f=>f.text)].join(' '):line;
 // An explicit subject change must not drag in yesterday's lesson.
 const text=phrase(topic);
 const methodsMentioned=mentionedMethods(s,viewer,text,selection.scene==='training'&&!text.trim());
 const named=[];
 let remainder=text;
 for(const [system,label] of labels)if(remainder.includes(label)){
  named.push(system);
  remainder=remainder.replaceAll(label,' ');
 }
 const handlingTopic=handling.test(topic)||named.length>0;
 const studying=lesson.test(topic)||intuit.test(topic)||handlingTopic||methodsMentioned.size>0;
 const review=resume&&beat.includes(current)&&studying;
 let entries=practice??[];
 if(!entries.length&&continuing&&!Object.keys(hint).length){
  // An answer at the same time as the practice record can otherwise hide
  // both the initial setback and the later success. Never infer time from
  // elapsed costs of concurrent actions or borrow the teacher's receipts.
  let prior;
  if(review)for(const id of actor.knowledge){
   const f=s.world.facts[id];
   if(f?.sceneAt!==undefined&&f.sceneAt<s.time&&(!prior||f.revision>prior.revision))prior=f;
  }
  entries=Object.values(s.history).filter(({result:r})=>
   r.revision===s.revision||r.gameplaySpan?.endRevision===s.revision||r.gameplayActivity?.endRevision===s.revision||
   prior&&r.revision<current.revision&&r.revision>prior.revision).sort((a,b)=>a.result.revision-b.result.revision);
 }
 const {disciplines,skills,professions,actions,preparation,learned}=practiceSubjects(viewer,entries,!!practice?.length);
 if(!explicit&&!disciplines.size&&!skills.size&&!professions.size&&
    (selection.scene&&selection.scene!=='ordinary'&&!handlingTopic&&!methodsMentioned.size||!studying))return;
 if(hint.discipline)disciplines.add(hint.discipline);
 if(hint.skill)skills.add(hint.skill);
 if(hint.profession)professions.add(hint.profession);
 if(!disciplines.size)for(const d of mortalDisciplines)if(paths[d][0].test(topic))disciplines.add(d);
 for(const d of named)disciplines.add(d);
 if(!skills.size)for(const k of ordinarySkillNames)if(remainder.includes(phrase(k)))skills.add(k);
 const moves=movementEvidence(s,viewer,methodsMentioned,skills,disciplines);
 // A physical movement can draw on footwork without consuming force.
 // Leave unrelated enrolments out of a named style's lesson.
 if(!disciplines.size&&s.martial?.[viewer]&&moves.some(x=>paths.martial[0].test(x.skill)))disciplines.add('martial');
 if(!disciplines.size&&!moves.length&&(handlingTopic||selection.scene==='training')){
  for(const [d,table] of Object.entries(fightingSources))if(s[table]?.[viewer])disciplines.add(d);
 }
 // A reader may know the method's name before taking up the trade.
 // Match only the viewer's own sources, never a teacher's private ones.
 const methods=new Map();
 for(const k of professions.size?professions:Object.keys(s.economy?.professions??{})){
  if(!Object.hasOwn(s.economy?.professions??{},k))continue;
  const knownMethods=professionalTechniques(s,viewer,k);
  const mentioned=knownMethods.filter(t=>text.includes(phrase(t.name))||skills.has(t.skill));
  if(mentioned.length||text.includes(phrase(k))||actor.career?.[k]?.skills.some(skill=>text.includes(phrase(skill))||skills.has(skill))){
   if(actor.career?.[k]||knownMethods.length)professions.add(k);
  }
  if(knownMethods.length)methods.set(k,mentioned.length?mentioned:knownMethods);
 }
 if(restrictedTitle(s,viewer))disciplines.clear();
 // Use earned, actor-scoped evidence. A request by itself says nothing
 // about experience, access to equipment or who taught the student.
 const practiceRecord=skills.size?ordinarySkillView(s,viewer).practicalSkills?.filter(x=>skills.has(x.skill)):[];
 const evidence=foundations(s,viewer,disciplines,moves,practiceRecord,handlingTopic);
 const experience=practiceRecord?.slice(0,4).map(({skill,successes,setbacks})=>({skill,successes,setbacks}));
 const craft=[...professions].flatMap(profession=>{
  const c=Object.hasOwn(actor.career??{},profession)?actor.career[profession]:null;
  const techniques=methods.get(profession)?.slice(0,4);
  if(!c&&!techniques)return [];
  const held=c?.skills??[],relevant=held.filter(k=>skills.has(k));
  return [{profession,skills:(relevant.length?relevant:held).slice(0,4),qualifications:c?.qualifications.slice(0,3)??[],
   ...(techniques?{techniques}:{})}];
 }).slice(0,4);
 const subjects=[...disciplines,...skills,...professions,...craft.flatMap(c=>c.techniques?.map(t=>t.name)??[])];
 const phrases=subjects.map(phrase);
 const localFocus=subjects.length&&topic?tokens(topic).some(w=>w.length>=4&&!lesson.test(w)):false;
 const query=new Set(tokens([topic,...subjects].join(' ')).filter(w=>w.length>=4&&!filler.has(w)));
 const cast=new Set([viewer,...people.map(p=>p.id)]),profiles=new Map(),customs=[],history=[],linksToPast=[];
 const names=new Set([...cast].flatMap(id=>tokens(s.actors[id]?.living?.name??'')));
 // A repeated site heading can outscore the action itself on a resume.
 // Keep place names available for local customs, outside the analogy search.
 const places=new Set(tokens(s.world?.entities[actor.location]?.name??''));
 for(const label of topic.matchAll(/(?:\p{Lu}[\p{L}\p{M}-]+ ){1,3}(?:Court|Ward|Street|Hall|Square|Bridge|Gate|Market|Harbour)\b/gu))
  for(const token of tokens(label[0]))places.add(token);
 const local=localTraditions(s,actor.location);
 // Phrases distinguish one school, trade or exercise from incidental mentions
 // of a common word like 'balance'. Discard calendar noise in older scenes.
 const relevant=w=>query.has(w)&&!names.has(w)&&!/^\d+$/.test(w);
 const direct=new Set((references.length?references:at.flatMap(f=>tokens(f.text))).filter(relevant));
 const owned=new Set(actor.knowledge),applied=new Set(actions.map(x=>x.applied)),discoveries=[];
 const terms=tokens(topic).filter(relevant);
 const pairs=new Set(terms.slice(1).map((w,i)=>terms[i]+' '+w));
 for(const f of known){
  if(f.kind!=='fact'||recent.some(x=>x.id===f.id)&&f.sceneAt!==undefined)continue;
  const entity=s.world?.entities[f.entityId];
  const parts=tokens(f.text),words=new Set(parts),body=' '+parts.join(' ')+' ';
  const shared=[...words].filter(relevant),matches=shared.length;
  let paired=0,previous;
  for(const word of parts)if(word.length>=4&&!filler.has(word)&&!names.has(word)&&!/^\d+$/.test(word)){
   if(pairs.has(previous+' '+word))paired++;
   previous=word;
  }
  if(f.discovery==='resolved'&&owned.has(f.id)){
   if(learned.has(f.id))discoveries.push(f.id);
   if(learned.has(f.id)||applied.has(f.id))include(f);
   else if((explicit||studying)&&matches>=2){
    const cues=shared.filter(w=>!places.has(w)&&!lesson.test(w)&&(direct.has(w)||!subjects.includes(w)));
    if(cues.length>=2)linksToPast.push({f,shared:cues,paired:cues.length===shared.length?paired:0,direct:cues.filter(w=>direct.has(w)).length});
   }
  }
  const related=phrases.some(k=>body.includes(k));
  const teaching=lesson.test(f.text);
  const score=Math.min(matches,10)+Math.min(paired,3)*5+(related?4:0)+(teaching?3:0);
  const links=entity?.links?.filter(l=>l.kind==='actor')??[];
  if(['person','spirit'].includes(entity?.kind)&&links.length===1&&cast.has(links[0].id)&&
     f.discovery==='narrative'&&f.sceneAt===undefined){
   const id=links[0].id;
   const bio=/\b(biography|personal profile|outlook|learning style|teaching style)\b/.test(phrase(f.id))||f.id.startsWith('fact-life-');
   const identity=bio||profile.test(f.text);
   if(identity||teaching&&(matches>=2||related)){
    if(!profiles.has(id))profiles.set(id,[]);
    profiles.get(id).push({f,score:score+(bio?45:identity?14:0),identity});
   }
  }
  const custom=culturalRecord(f.id)||tradition.test(f.text)&&teaching&&entity?.kind!=='person';
  if(custom&&f.sceneAt===undefined&&(related||matches>=2||teaching&&local.has(f.entityId)&&!localFocus))
   customs.push({f,score:score+(local.has(f.entityId)?4:0)+(/\b(teaching|teachers?|instruction|apprentices?)\b/i.test(f.text)?6:0)});
  else if(!custom&&(teaching||f.discovery==='resolved')&&(paired||matches>=4||related))
   history.push({f,score});
 }
 const seen=new Set();
 function take(rows,n){
  const ids=[];
  if(!n)return ids;
  for(const {f} of rows.sort(byScore)){
   if(seen.has(f.id))continue;
   include(f);seen.add(f.id);ids.push(f.id);
   if(ids.length===n)break;
  }
  return ids;
 }
 const voices=[],ideas=/\b(?:(?:how|ways?)\b.*\b(?:teach|learn|study|train)|teach me)\b/i.test(line)||explicit&&!topic;
 for(const id of cast){
  const rows=profiles.get(id);
  if(!rows)continue;
  const accounts=take(rows,id===viewer?1:2);
  const idea=(ideas||!actions.length&&verbal.test(topic))&&rows.filter(x=>x.identity&&accounts.includes(x.f.id)).map(x=>possibility(x.f.text)).find(Boolean);
  voices.push({actorId:id,accounts,...(idea?{possibility:idea}:{})});
 }
 const transfer=connections(s,viewer,linksToPast,actions,skills,include);
 const pursuits=pursuitContext(s,viewer,disciplines),condition=disciplines.size&&practiceCondition(actor,s.time);
 for(const {fact} of transfer)seen.add(fact);
 const traditions=take(customs,2),earlier=take(history,2-transfer.length);
 const firstSetback=experience?.some(x=>x.setbacks&&!x.successes);
 const repetitive=resume&&recent.filter(f=>f.sceneAt!==undefined&&verbal.test(f.text)).length>=2;
 return {
  ...(evidence?{foundations:evidence}:{}),
  ...(actions.length?{practice:actions.slice(-4)}:{}),
  ...(pursuits.length?{pursuits}:{}),
  ...(condition?.retentionPercent<100?{practiceCondition:condition}:{}),
  ...(actions.length||learned.size||preparation.size||practice?.length?{discoveries}:{}),...(transfer.length?{transfer}:{}),
  ...(disciplines.size?{paths:[...disciplines].map(d=>({discipline:d,...(preparation.has(d)?{practice:preparation.get(d)}:ideas?{possibility:paths[d][1]}:{})}))}:{}),
  ...(skills.size?{skills:[...skills].slice(0,6),...(firstSetback?{skillCue:'A false start in practice leaves prior understanding intact.'}:{})}:{}),
  ...(professions.size?{professions:[...professions].slice(0,4)}:{}),
  ...(experience?.length?{experience}:{}),...(craft.length?{craft}:{}),
  ...(voices.length?{voices}:{}),...(traditions.length?{traditions}:{}),...(earlier.length?{earlier}:{}),
  direction:repetitive?'Recent accounts already compare or explain. Give the next telling moment room. Skip the prediction and recap unless invited.':
   transfer.length?'A familiar pattern may suggest an immediate hunch. Let its owner act on it, doubt it or pass it by.':
   'Assume everyday understanding. Compress routine practice unless something changes.',
  limits:'Practice records performance. A connection grants no discovery, proof, technique or decision.'
 };
}
