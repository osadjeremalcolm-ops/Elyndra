// Read-only directions for the GM. The native planners, ordinary checks,
// professions and journal remain the only owners of practice and its cost.
import {mortalDisciplines} from './world-inheritance.mjs';
import {isNativePreparation} from './native-development.mjs';
import {ordinarySkillNames,ordinarySkillView} from './contextual-checks.mjs';
import {culturalRecord,localTraditions} from './cultural-life.mjs';
import {restrictedTitle} from './families.mjs';

const paths={
 martial:[/\b(martial|footwork|flesh tempering|vital force|sparring|standing root)\b/i,
  'Let terrain, a partner or a familiar load test a habit. A master’s use of force can look quite unlike a beginner’s movement.'],
 arcane:[/\b(arcane|spells?|spellcraft|spellcasting|mana)\b/i,
  'A working spell might solve a village problem in an unexpected way. Let the caster’s tradition shape how they picture the principle.'],
 soul:[/\b(soul|soulcraft|soul resonance)\b/i,
  'Distinguish a resonance the student can actually perceive from what memory, feeling or a trusted witness suggests it means.'],
 runic:[/\b(runic|runes?|glyphs?)\b/i,
  'Wear, grain or a joint in the surface could change how a glyph is read. A maker may see a flaw before the inscriber.'],
 dimensional:[/\b(dimensional|spatial|apertures?|portals?)\b/i,
  'Try a traveller’s sense of direction against the demands of moving a person or precious cargo through an available passage.'],
 transmutation:[/\b(transmutation|genesis control|transmuting)\b/i,
  'Consider a living model, a borrowed trait and the effort of regulating or relinquishing a change the practitioner can sustain.'],
 covenant:[/\b(covenant|spirit pact|spirit bond)\b/i,
  'A spirit has its own reasons to teach, refuse, misunderstand or propose a different task. Leave room for either partner to learn.'],
 mysticism:[/\b(mysticism|liturgy|consecration|sacred rite)\b/i,
  'A family custom, a temple’s rite and a patron’s will can disagree. A flawless observance promises no answer.']
};
const lesson=/\b(?:practi[cs](?:e[sd]?|ing)|train(?:s|ed|ing)?|learn(?:s|t|ed|ing)?|teach(?:es|ing|ers?)?|taught|instruct(?:ion|or|ed|ing)|lessons?|students?|pupils?|drills?|spar(?:ring)?|exercises?|apprentice\w*|mentor(?:ship|ing)?|stud(?:y|ying|ied|ies)|tutor(?:ing)?|manuals?|workmanship|copying|rehears\w*|cultivat\w*|conditioning|demonstrat\w*|try again|show me how)\b/i;
const profile=/\b(?:biography|personal profile|outlook|temperament|upbringing|raised (?:by|in|among)|grew up|former|prefers?|habit|impatient|insists?|by trade|self taught|learns? best|tends to)\b/i;
const tradition=/\b(?:tradition\w*|customs?|teaching style|apprentices usually|by convention|(?:school|lineage|guild|college|monastery|workshop|household|academy|temple|clan) (?:teaches|holds|expects|requires|favours))\b/i;
const verbal=/\b(?:predict\w*|compar\w*|explain\w*|what did|what would|reported|described|wants to know|hypothes\w*)\b/i;
const tokens=text=>text.normalize('NFC').toLowerCase().match(/[\p{L}\p{N}\p{M}]+/gu)??[];
const phrase=text=>' '+tokens(text).join(' ')+' ';
const key=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x)&&!Object.hasOwn(Object.prototype,x);
const byScore=(a,b)=>b.score-a.score||b.f.revision-a.f.revision||a.f.id.localeCompare(b.f.id);

function request(x){
 if(x===undefined||typeof x==='boolean')return {};
 if(!x||typeof x!=='object'||Array.isArray(x)||!Object.keys(x).length||
    Object.entries(x).some(([k,v])=>!['discipline','skill','profession'].includes(k)||!key(v)||
     k==='discipline'&&!mortalDisciplines.includes(v)))throw Error('invalid learning focus');
 return x;
}

// Only the batch knows which unlabelled trade receipts belong to its player.
// Historical native training and checks must name their own participant.
function practiceSubjects(viewer,entries,playerSteps){
 const disciplines=new Set(),skills=new Set(),professions=new Set();
 for(const {result:r,encounterAction:q,resistance} of entries){
  if(r.status!=='committed')continue;
  const check=r.check?.actorId===viewer?r.check:resistance?.actorId===viewer?resistance:null;
  if(check&&(check.learning||check.method))skills.add(check.skill);
  if(q?.actorId===viewer&&q.intent.startsWith('cultivate-')){
   const d=q.intent.slice(10);
   const field=({martial:'cultivation',soul:'soulCultivation',arcane:'arcaneCultivation',runic:'runicCultivation'})[d]??d;
   if(mortalDisciplines.includes(d)&&isNativePreparation(d,r[field]?.kind))disciplines.add(d);
  }
  if(!playerSteps)continue;
  // Contextual attempts can also exercise a native art.
  if(r.martialConditioning?.trainingDelta||r.martialMastery)disciplines.add('martial');
  if(r.spiritualInsight?.gain)disciplines.add('soul');
  if(r.formulaInsight)disciplines.add('arcane');
  if(r.glyphInsight)disciplines.add('runic');
  const job=r.occupation;
  if(job?.profession&&(job.mentorship||job.mastery||job.cpDelta||job.skill||job.qualification))professions.add(job.profession);
  if(job?.skill)skills.add(job.skill);
  for(const work of [job,r.inventory,r.health]){
   for(const k of Object.keys(work?.mastery??{}))skills.add(k);
  }
 }
 return {disciplines,skills,professions};
}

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
 const current=recent[0],line=focus.join(' ');
 const continuing=!line||/^(?:yes|yh|yeah|again|continue|ready|repeat|try it|try again|do it|same again)[.!, ]*$/i.test(line.trim())||
  current&&focus.every(t=>phrase(current.text).includes(phrase(t)));
 const resume=continuing&&!Object.keys(hint).length&&current&&(current.sceneAt===s.time||current.sceneAt===undefined);
 const topic=resume?[line,current.text].join(' '):line;
 // An explicit subject change must not drag in yesterday's lesson.
 const prior=recent.find(f=>f.sceneAt!==undefined&&f.revision<current.revision);
 const review=current?.sceneAt===s.time&&prior&&lesson.test(topic);
 let entries=practice??[];
 if(!entries.length&&continuing&&!Object.keys(hint).length){
  entries=Object.values(s.history).filter(({result:r})=>
   r.revision===s.revision||r.gameplaySpan?.endRevision===s.revision||r.gameplayActivity?.endRevision===s.revision||
   review&&r.revision<current.revision&&r.revision>prior.revision).sort((a,b)=>a.result.revision-b.result.revision);
 }
 const {disciplines,skills,professions}=practiceSubjects(viewer,entries,!!practice?.length);
 if(!explicit&&!disciplines.size&&!skills.size&&!professions.size&&
    (selection.scene&&selection.scene!=='ordinary'||!lesson.test(topic)))return;
 const text=phrase(topic);
 if(hint.discipline)disciplines.add(hint.discipline);
 if(hint.skill)skills.add(hint.skill);
 if(hint.profession)professions.add(hint.profession);
 if(!disciplines.size)for(const d of mortalDisciplines)if(paths[d][0].test(topic))disciplines.add(d);
 if(!skills.size)for(const k of ordinarySkillNames)if(text.includes(phrase(k)))skills.add(k);
 if(!professions.size)for(const [k,c] of Object.entries(actor.career??{})){
  if(text.includes(phrase(k))||c.skills.some(skill=>text.includes(phrase(skill))||skills.has(skill)))professions.add(k);
 }
 if(restrictedTitle(s,viewer))disciplines.clear();
 // Use earned, actor-scoped evidence. A request by itself says nothing
 // about experience, access to equipment or who taught the student.
 const practiceRecord=skills.size?ordinarySkillView(s,viewer).practicalSkills?.filter(x=>skills.has(x.skill)):[];
 const experience=practiceRecord?.slice(0,4).map(({skill,successes,setbacks})=>({skill,successes,setbacks}));
 const craft=[...professions].flatMap(profession=>{
  const c=Object.hasOwn(actor.career??{},profession)?actor.career[profession]:null;
  if(!c)return [];
  const relevant=c.skills.filter(k=>skills.has(k));
  return [{profession,skills:(relevant.length?relevant:c.skills).slice(0,4),qualifications:c.qualifications.slice(0,3)}];
 }).slice(0,4);
 const subjects=[...disciplines,...skills,...professions];
 const phrases=subjects.map(phrase);
 const localFocus=subjects.length&&topic?tokens(topic).some(w=>w.length>=4&&!lesson.test(w)):false;
 const query=new Set(tokens([topic,...subjects].join(' ')).filter(w=>w.length>=4&&!/^(?:that|with|from|this|after|their|before|they|have|when|what|then|there|were|would|about|still|only|himself|herself)$/.test(w)));
 const cast=new Set([viewer,...people.map(p=>p.id)]),profiles=new Map(),customs=[],history=[];
 const local=localTraditions(s,actor.location);
 // Phrases distinguish one school, trade or exercise from incidental mentions
 // of a common word like 'balance'. Discard calendar noise in older scenes.
 const terms=tokens(topic).filter(w=>query.has(w)&&!/^\d+$/.test(w));
 const pairs=new Set(terms.slice(1).map((w,i)=>terms[i]+' '+w));
 for(const f of known){
  if(f.kind!=='fact'||recent.some(x=>x.id===f.id)&&f.sceneAt!==undefined)continue;
  const entity=s.world?.entities[f.entityId];
  const parts=tokens(f.text),words=new Set(parts),body=' '+parts.join(' ')+' ';
  let matches=0,paired=0,previous;
  for(const word of words)if(query.has(word))matches++;
  for(const word of parts)if(word.length>=4&&!/^\d+$/.test(word)){
   if(pairs.has(previous+' '+word))paired++;
   previous=word;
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
  for(const {f} of rows.sort(byScore)){
   if(seen.has(f.id))continue;
   include(f);seen.add(f.id);ids.push(f.id);
   if(ids.length===n)break;
  }
  return ids;
 }
 const voices=[];
 for(const id of cast){
  const rows=profiles.get(id);
  if(!rows)continue;
  const accounts=take(rows,id===viewer?1:2);
  const idea=rows.filter(x=>x.identity&&accounts.includes(x.f.id)).map(x=>possibility(x.f.text)).find(Boolean);
  voices.push({actorId:id,accounts,...(idea?{possibility:idea}:{})});
 }
 const traditions=take(customs,2),earlier=take(history,2);
 const skillCue=experience?.some(x=>x.setbacks&&!x.successes)?
  'Leave room for a false start, an imperfect imitation or help from someone who struggled with this too.':
  experience?.some(x=>x.setbacks&&x.successes)?
  'Success and setbacks coexist. Look for what changed in the situation before making this a permanent weakness.':
  'Let an attempt, imitation, play or a mistake carry the lesson. Leave the student’s interpretation open.';
 const repetitive=resume&&recent.filter(f=>f.sceneAt!==undefined&&verbal.test(f.text)).length>=2;
 return {
  ...(disciplines.size?{paths:[...disciplines].map(d=>({discipline:d,possibility:paths[d][1]}))}:{}),
  ...(skills.size?{skills:[...skills].slice(0,6),skillCue}:{}),
  ...(professions.size?{professions:[...professions].slice(0,4),workCue:'Start with the actual work, tools, people served and local standards. A capable practitioner may teach poorly.'}:{}),
  ...(experience?.length?{experience}:{}),...(craft.length?{craft}:{}),
  ...(voices.length?{voices}:{}),...(traditions.length?{traditions}:{}),...(earlier.length?{earlier}:{}),
  direction:repetitive?'Recent accounts already compare or explain. Give the next telling moment room. Skip the prediction and recap unless invited.':
   'Let upbringing, temperament and local custom differ. Use a fitting gesture, story, task, rivalry, silence or explanation. Compress familiar repetition.',
  limits:'Possibilities only. Check the actual cast, consent, ability and receipts. Keep discoveries personal and decisions with their owners.'
 };
}
