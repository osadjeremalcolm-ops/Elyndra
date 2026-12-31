import {controlKnown} from './lineage-awareness.mjs';
// Individual Covenant and Mysticism wonders. The native owner supplies energy,
// time, contact, skill, agency and proof. A wonder has no authority to spend
// another actor's power or invent a message, permission, prayer or pact.
const C='covenant',M='mysticism',all=new Map();
const kind=k=>'invoke-'+k+'-wonder';
function add(id,name,condition,test,actions,effects,ability){
 all.set(id,{name,condition,test,actions:actions.split(' '),effects:effects.split(' '),ability});
}
function pair(key,f,h,d){
 add(key+'-'+f+'-heavenly',...h);
 add(key+'-'+f+'-divine',...d);
}
// Prerequisites are evaluated on actual records. A consenting encounter can
// leave a lasting proof without conferring a new, current right to use it.
const pact=x=>!!x.binding?.state&&x.binding.initiator===x.a&&x.binding.spirit===x.m.attuned;
const paid=x=>pact(x)&&x.binding.state.paid?.initiator===x.binding.terms.initiator;
const listened=x=>!!x.m.communion?.fact&&x.m.communion.spirit===x.m.perceived&&x.knows(x.m.communion.fact);
const word=x=>!!x.m.patron&&x.s.mysticismSites?.[x.m.site]?.patron===x.m.patron&&x.knows(x.s.mysticismSites[x.m.site].fact);
const home=x=>word(x)&&x.s.mysticismSites[x.m.site].location===x.actor.location;
const blessing=x=>x.blessing?.source===x.a&&x.blessing.status==='ready'&&x.blessing.until>x.s.time;
const lesson=(x,i)=>(x.m.liturgy?.[i]??0)>0||x.r>i;
const gathered=x=>x.m.proofs.includes('Intercession');
pair(C,'perception',
 ['Lantern of Hidden Footsteps','Hear a spirit’s own teaching and open all twelve facets.',x=>listened(x)&&x.n('facet')===12,'receive-communion resonate','speech facet study','Open a personal listening channel to known local spirits. Resonance and accepted words weave facets and practical insight.'],
 ['The Mirror Behind the Eye','Attune to a spirit and open every axis of perception.',x=>!!x.m.attuned&&x.n('axis')===8,'open-position channel-harmony receive-communion','axis mirror study','Reflect a newly opened position into a matching branch. A spirit’s words and harmony develop the axes and current principle.']);
pair(C,'communication',
 ['Whispering Reed Choir','Stand beside the living spirit whose teaching you remember.',x=>listened(x)&&x.near(x.m.perceived),'receive-communion study','speech breath calm','Invite a willing known spirit to speak across an unfamiliar channel. Study and received words steady breathing and still the Nexus.'],
 ['Letters Written in Rain','Fulfil your first promise and remember the spirit’s own teaching.',x=>paid(x)&&listened(x),'receive-communion seal-amendment seal-renewal study','speech link study','Give each received teaching, study or sealed revision a physical thread in the Nexus and an echo in the current principle.']);
pair(C,'flexibility',
 ['Thread of the Many Keys','Open six axes while free of resonance strain.',x=>x.n('axis')>=6&&x.m.strain===0,'regulate attune-spirit accept-attunement','axis channel','Turn regulation or willing attunement into a branching key that opens axes and their channels.'],
 ['Tide Without a Shore','Hold harmony with at least three different chambers open.',x=>x.harmony&&x.n('chamber')>=3,'resonate regulate channel-harmony','reversal calm channel','Braid regulation and resonance together. Return a tide of reserve through released strain and unfold new channels.']);
pair(C,'architecture',
 ['House of Floating Bridges','Open a chamber with sixteen or more nodes beneath it.',x=>x.n('chamber')>0&&x.n('node')>=16,'open-position open-nexus-batch resonate','node link','Build outward from the Nexus. A resonance pulse or opened position sprouts nodes followed by links.'],
 ['Cathedral of Hollow Stars','Open four chambers and connect at least twenty-four links.',x=>x.n('chamber')>=4&&x.n('link')>=24,'open-position open-nexus-batch study','mirror chamber','Build a reflected branch beside a new opening. Study and construction unfold prepared resonant chambers.']);
pair(C,'conduit',
 ['Well of the Living Thread','Seal a pact and contribute the full promised share of your own resonance.',paid,'contribute-resonance channel-harmony resonate','channel breath','Resonance, a true contribution or a channeled pact grows living channels and returns breath.'],
 ['River Beneath Silence','Channel a fulfilled pact and settle its strain completely.',x=>x.harmony&&x.m.strain===0,'channel-harmony restore-nexus resonate','silence link calm','Conduct permitted harmony even in a silent field and weave its current into calming links.']);
pair(C,'manifestation',
 ['Jade Lantern Double','Share a teaching and open a chamber with at least four links.',x=>listened(x)&&x.n('chamber')&&x.n('link')>=4,'resonate channel-harmony project-spirit embody-spirit','body link','A lantern double takes shape during resonance and permitted spirit work. It mends your flesh and weaves new links.'],
 ['Vestment of Seven Shadows','Channel harmony with seven open axes.',x=>x.harmony&&x.n('axis')>=7,'channel-harmony embody-spirit resonate','echo chamber study','Draw a shadow from a paid technique to reclaim a fraction of its cost. Resonance and manifestations unfold chambers and teach the current principle.']);
pair(C,'coordination',
 ['Dancing Pair of Bells','Open two chambers and complete reciprocity study.',x=>x.n('chamber')>=2&&x.studied('reciprocity'),'open-position align-nexus-pair channel-harmony','mirror breath','Ring an answering bell beside an opening or harmony. A second ready position answers a single opening and breath returns.'],
 ['Celestial Counterpoint','Earn harmonic channeling and open at least thirty-two nodes.',x=>x.harmony&&x.n('node')>=32,'authorize-technique channel-harmony regulate','reversal link breath','Weave authorization, harmony and regulation into living links and restored breath. Regulation also recovers resonance.']);
pair(C,'integration',
 ['Dream of Joined Roots','Hold an attunement while twenty channels and twelve nodes are open.',x=>!!x.m.attuned&&x.n('channel')>=20&&x.n('node')>=12,'resonate integrate-spirit transform-spirit','node body','Your body grows a second root system. Resonance or a willing transformation threads new nodes through your recovering flesh.'],
 ['The Returning Twin','Earn harmony with both your spirit and your first sealed pact present.',x=>x.harmony&&pact(x)&&x.near(x.m.attuned),'channel-harmony integrate-spirit transform-spirit study','body study echo','Let an inner twin study and mend you during harmony, transformation or study. Reclaim part of spent personal resonance.']);
pair(C,'network',
 ['Lantern Roads','Open eight links and at least three chambers.',x=>x.n('link')>=8&&x.n('chamber')>=3,'open-position join-network resonate','link study','Light a road through the Nexus. Opening positions, joining a network and resonating lay links that teach the current principle.'],
 ['Constellation of Returning Birds','Channel harmony and connect thirty-six links.',x=>x.harmony&&x.n('link')>=36,'form-network channel-harmony open-position','mirror link echo','Paid network work and harmony return energy as linked stars. A single opening seeds a matching branch and further links.']);
pair(C,'environment',
 ['Rain Between Worlds','Resonate with at least one quarter of your Nexus strain limit occupied.',x=>x.m.cru>0&&x.m.strain>=Math.ceil(x.l.maxStrain/4),'resonate regulate','body calm','Condense spent tension into healing rain. Resonance and regulation bathe your body and calm the Nexus.'],
 ['The Silent Orchard','Stand beside your harmonized partner with no accumulated strain.',x=>x.harmony&&x.near(x.harmony.spirit)&&x.m.strain===0,'channel-harmony resonate manifest-world-covenant','silence node body','Root a living orchard in silence. It permits paid harmony, grows nodes and mends the bearer during resonance or a world covenant.']);
pair(C,'creativity',
 ['Quill of Fireflies','Complete the study of reciprocity and open the twelfth facet.',x=>x.studied('reciprocity')&&x.m.open?.includes('facet-12'),'study receive-communion seal-amendment','study node','Fireflies write the present principle into new nodes while you study, hear a teaching or seal a revision.'],
 ['Script of Unwritten Roads','Build the first part of specificity study after achieving harmony.',x=>x.harmony&&x.m.study?.specificity>0,'study seal-amendment seal-renewal','channel link study','Living script grows channels and links and studies alongside you during research or sealed revisions.']);
pair(C,'sovereignty',
 ['Banner of the Unbowed','Own a sealed pact and open eight axes without strain.',x=>pact(x)&&x.n('axis')===8&&x.m.strain===0,'resonate channel-harmony','silence chamber','Plant an inward banner that carries your authorized voice through silence and opens ready chambers.'],
 ['Mandate of the Echoing Crown','Prove harmony and pay your full share with four chambers open.',x=>paid(x)&&x.harmony&&x.n('chamber')>=4,'channel-harmony assert-spirit-domain manifest-realm-covenant regulate','reversal study calm','Turn regulation into a returning chorus of resonance. Domain work, harmony and regulation teach the next principle and ease strain.']);
pair(C,'resilience',
 ['Bell That Will Not Break','Seal a pact and stand with nonzero strain below one quarter of the maximum.',x=>pact(x)&&x.m.strain>0&&4*x.m.strain<x.l.maxStrain,'regulate restore-nexus resonate','body breath','Recast regulation, resonance and reconstruction as a bell that restores flesh and breath.'],
 ['Unbroken Wheel','Channel a pact, release every trace of strain and hold at least eight resonance.',x=>x.harmony&&x.m.strain===0&&x.m.cru>=8,'regulate restore-nexus','body reversal study','Turn regulation into resonance. Each release or repair also mends the body and teaches the current principle.']);
add('throne-of-ten-thousand-spirits','Court of Ten Thousand Lamps','Attune to a spirit while six distinct axes are open.',x=>!!x.m.attuned&&x.n('axis')>=6,'channel-harmony resonate form-network receive-communion','speech link chamber breath','Gather willing local speakers at an unseen court. Communion, networks, harmony and resonance kindle links and chambers and renew breath.');
add('eyes-of-the-primordial-spirit','Eyes Before Language','Perceive a living spirit and open the facet matching its axis.',x=>x.near(x.m.perceived)&&x.m.open?.includes('facet-'+x.s.spirits?.[x.m.perceived]?.axis),'receive-communion study open-position','speech mirror study channel','Understand a willing unfamiliar speaker through personal communion. Study and communion awaken channels and practical insight. A single opening unfolds a twin.');
add('eternal-harmonic-heart','Second Heart of Eternity','Open the core and three facets while entirely calm.',x=>x.m.open?.includes('core')&&x.n('facet')>=3&&x.m.strain===0,'resonate regulate restore-nexus','reversal body breath calm','A second heart transmutes released strain into resonance and pulses healing and breath through your body as you resonate, regulate or repair.');
add('primordial-elemental-covenant-bloodline','Garden of the Eight Winds','Hear a spirit’s lesson while its native axis is open.',x=>listened(x)&&x.m.open?.includes('axis-'+x.s.spirits?.[x.m.perceived]?.axis),'resonate channel-harmony transform-spirit manifest-world-covenant','silence axis channel body','Eight winds penetrate spiritual silence. Each pulse of resonance, permitted harmony or transformation grows axes and channels and mends flesh.');
add('worldbound-covenant-soul','Quiet World Within','Attune to a local spirit with twelve channels and no strain.',x=>x.near(x.m.attuned)&&x.n('channel')>=12&&x.m.strain===0,'channel-harmony resonate assert-spirit-domain','silence chamber study echo','Form an inward world that bears authorized harmony through silence. Paid releases return part of their power and new chambers take shape beside the current principle.');
pair(M,'vessel',
 ['Cup of the Dawn','Form a sacred vessel and return to your own shrine.',x=>x.m.vessel&&home(x),'prepare-rite benediction','body breath','Each rite prepared or personal benediction received pours healing sunlight through flesh and lungs.'],
 ['Sevenfold Reliquary','Hold a formed vessel, a ready personal blessing and at least ten sacred charge.',x=>x.m.vessel&&blessing(x)&&x.m.charge>=10,'prepare-rite restore-sacred-vessel use-blessing','cache study','Store a measure of sacred charge outside your vessel. Recover it as a rite, reconstruction or blessing teaches the current liturgy.']);
pair(M,'liturgy',
 ['Script of Falling Stars','Study the fifth liturgy beside your own patron’s shrine.',x=>lesson(x,4)&&home(x),'study-liturgy prepare-rite','study breath','Stars trace the current liturgy beside your own preparations and studies. Reading them restores breath.'],
 ['Living Testament','Form a vessel and begin the liturgy of manifestation.',x=>x.m.vessel&&lesson(x,5),'study-liturgy benediction use-blessing','cache body','Seal a reserve in a living page. Study and personal blessing draw it back into the vessel and mend the reader.']);
pair(M,'mercy',
 ['White Lotus Procession','Complete intercession and return to the shrine holding at least six charge.',x=>gathered(x)&&home(x)&&x.m.charge>=6,'prepare-rite offer-intercession perform-miracle','body mercy','Every preparation, intercession and accepted miracle blooms into personal healing. The same willing miracle patient receives the lotus bloom.'],
 ['River of Second Chances','Form a vessel after intercession and study the sixth liturgy.',x=>gathered(x)&&x.m.vessel&&lesson(x,5),'prepare-rite restore-injury perform-miracle','mercy study breath','Turn rites and restorations into flowing scripture and breath. A consenting miracle patient receives the healing current.']);
pair(M,'manifestation',
 ['Wings of the Vigil','Complete intercession and hold a personal benediction ready.',x=>gathered(x)&&blessing(x),'use-blessing manifest use-manifestation use-legate','echo body','A winged reflection mends your body through your own blessing and manifestation. Its feathers catch part of paid personal releases.'],
 ['Mirror Host','Form a vessel and hold a benediction at its home shrine.',x=>x.m.vessel&&blessing(x)&&home(x),'prepare-rite manifest use-manifestation incarnate','cache study breath','Send a choir of reflections into your rites and manifestations. They carry stored charge, liturgical practice and breath back to you.']);
pair(M,'sanctuary',
 ['Hearth That Walks','Complete intercession and receive a new personal blessing at home.',x=>home(x)&&gathered(x)&&blessing(x),'study-liturgy prepare-rite sanctify','pilgrim body','Carry the shrine’s hearth with you. Recite known liturgy while away from the shrine and heal through study, preparation or sanctification.'],
 ['Walled Garden of Heaven','Leave the home shrine with a formed vessel and at least eight sacred charge.',x=>x.m.vessel&&word(x)&&!home(x)&&x.m.charge>=8,'prepare-rite establish-domain use-domain sanctify','pilgrim cache breath','Carry a garden beyond the shrine for recitation. Its stored charge and breath feed rites or your own domain.']);
pair(M,'concord',
 ['Two Candles in One Flame','Complete intercession and begin the fifth liturgy with at least four charge.',x=>gathered(x)&&lesson(x,4)&&x.m.charge>=4,'offer-intercession prepare-rite use-concord','study body','Light a second candle beside your sacred workings. Rites, offers of intercession and personal concord teach the liturgy and heal you.'],
 ['Round of the Heavenly Choir','Form a sacred vessel and make another approved offer of intercession.',x=>x.m.vessel&&Object.values(x.s.mysticismBlessings??{}).some(b=>b.source===x.a&&b.status==='offered'&&b.until>x.s.time),'offer-intercession prepare-rite use-concord use-theophany','echo study breath','A choir catches spent charge in personal concord. Preparing rites or offering intercession also teaches the liturgy and renews breath.']);
add('heart-of-the-living-reliquary','Sun within the Reliquary','Hold sacred charge after consecration at your home shrine.',x=>home(x)&&x.m.proofs.includes('Consecration')&&x.m.charge>=4,'prepare-rite restore-sacred-vessel use-blessing','cache body breath study','Store a small sun in the vessel. Preparation, repair and personal blessing recall its reserve, restore flesh and breath and illuminate scripture.');
add('eyes-of-the-sacred-word','Scripture across the Sky','Stand at a shrine whose sacred word you know, or discern it through innate sight.',x=>Object.values(x.s.mysticismSites??{}).some(v=>v.law===x.m.law&&v.location===x.actor.location&&x.knows(v.fact)),'study-liturgy prepare-rite discern-sanctum','pilgrim study breath','Read liturgy through the sky even away from a familiar shrine. Each study, preparation and act of discernment renews breath and deepens liturgical practice.');
add('merciful-origin-bloodline','Blossoms of the First Spring','Begin studying benediction after consecration with charge in the vessel.',x=>word(x)&&lesson(x,2)&&x.m.charge>0,'prepare-rite perform-miracle restore-injury restore-sacred-vessel','body mercy study breath','Bloom through rites and restorations. Mend your own body and breath, deepen the current liturgy and magnify a consenting patient’s miracle.');
add('seraphic-incarnation-bloodline','Mantle of Six Wings','Stand at the patron shrine after consecration with eight charge gathered.',x=>home(x)&&x.m.proofs.includes('Consecration')&&x.m.charge>=8,'prepare-rite manifest use-manifestation incarnate use-incarnation','pilgrim body breath echo','Unfurl wings to recite away from the shrine. Their movement restores flesh and breath through rites and returns part of personally funded manifestations.');
add('crown-of-the-boundless-sanctuary','Shrine Beyond the Horizon','Carry at least four sacred charge away from your known patron shrine.',x=>word(x)&&!home(x)&&x.m.charge>=4,'prepare-rite sanctify establish-domain use-domain','pilgrim study cache body','Raise a temporary shrine for recitation wherever you travel. Personal rites and domains return stored charge, teach the liturgy and heal you.');
add('throne-of-sacred-concord','Throne of Answering Voices','Bear witness to accepted intercession in the presence of your patron’s shrine.',x=>gathered(x)&&home(x),'prepare-rite offer-intercession use-concord use-theophany','cache echo study body','Seat an answering choir at your rites, intercessions and personal concord. It returns stored charge and spent resonance while restoring flesh and transcribing scripture.');

const tier={heavenly:1,divine:2,supreme:3};
const amount=(m,key)=>key===C?m.cru:m.charge;
function profile(s,key,c,m){
 const rank=m.proofs.length,v=m.evolutions?.[c.id],stage=Array.isArray(v)?v.length:v??0,g=tier[s.inheritanceCatalog?.[c.id]?.grade];
 // Prepay all stored power. Duration, pulse count and potency grow
 // independently, including at the first few native attainments.
 const branch=key===C?(m.open?.length??0):0;
 const depth=key===C?0:Math.floor(8*(m.liturgy?.[rank]??0)/(s.mysticismLaws?.[m.law]?.liturgyRequirements?.[rank]??Infinity));
 const potency=(rank+2)*(g+1)+Math.floor(rank*rank*g/4)+stage*(rank+2)+Math.floor(branch/6)+depth;
 const remaining=1+g+Math.floor(rank/3)+stage;
 const seconds=480+180*rank+120*g+300*stage;
 const cost=key===M&&rank<2?0:2+g+Math.floor(rank/2)+stage;
 return {rank,stage,potency,remaining,seconds,cost};
}
function identity(s,key,c,m,l=s[key+'Laws']?.[m?.law]){
 if(!c||!l?.groupedAptitude||!all.has(c.id))return;
 const v=s.inheritanceCatalog?.[c.id],t=l.identity?.traits?.[c.id];
 if(!t||!v||!Array.isArray(m?.proofs))return;
 const grade=t.gift?'supreme':t.strength===6?'heavenly':t.strength===7?'divine':null;
 return grade&&v.grade===grade&&v.nativeLaw===key+'-v1'&&c.nativeLaw===v.nativeLaw&&c.lineage===v.lineage&&c.origin==='inherited'?all.get(c.id):undefined;
}
const own=(s,a,key,id)=>s.actors[a]?.living?.development?.constitutions?.find(c=>c.id===id&&c.expression==='expressed'&&c.nativeLaw===key+'-v1');
const alive=(s,b)=>typeof b==='string'&&s.actors[b]?.living?.health?.hp>0&&!s.lifecycles?.[b]?.death;
export function wonder(s,a,key,c,m,l,t){
 if(![C,M].includes(key)||!m||!l||!t)return;
 const d=identity(s,key,c,m,l),actor=s.actors[a];
 if(!d||!actor?.living)return;
 const scale=profile(s,key,c,m);
 const bound=m.binding&&s.covenantPacts?.[m.binding],peer=m.harmony&&s.covenantPacts?.[m.harmony];
 const x={a,s,actor,m,l,r:scale.rank,knows:k=>!!k&&actor.knowledge?.includes(k),
  near:b=>alive(s,b)&&s.actors[b].location===actor.location,
  n:f=>m.open?.filter(id=>l.positions?.[id]?.group===f).length??0,
  studied:k=>(m.study?.[k]??0)>=(l.studyRequirements?.[k]??l.study??Infinity),
  harmony:peer?.initiator===a&&peer.state?.channeled?peer:null,binding:bound,blessing:s.mysticismBlessings?.[a]};
 const met=!!d.test(x);
 const growth=d.effects.some(e=>['node','link','axis','channel','chamber','facet','mirror'].includes(e));
 return {name:d.name,condition:d.condition,met,ability:d.ability,scale:{...(growth?{saturatedBranchRelief:Math.ceil(scale.potency/6)}:{}),...scale,resource:key===C?'CRU':'sacred charge',triggers:[...d.actions],...(m.wonder?.id===c.id&&m.wonder.until>s.time?{active:{...m.wonder}}:{})}};
}
function power(s,a,key,id){
 const m=s[key]?.[a],c=own(s,a,key,id),d=identity(s,key,c,m);
 if(!d||!m)return;
 const l=s[key+'Laws'][m.law];
 return {m,c,d,l,scale:profile(s,key,c,m)};
}
export function validWonder(s,a,key,m){
 if(!Object.hasOwn(m,'wonder'))return true;
 const w=m.wonder,z=power(s,a,key,w?.id);
 if(!z||!w||Object.keys(w).some(k=>!['id','until','remaining','cache'].includes(k)))return false;
 const {d,scale}=z;
 return Number.isSafeInteger(w.until)&&w.until>0&&w.until-s.time<=scale.seconds&&
  Number.isSafeInteger(w.remaining)&&w.remaining>0&&w.remaining<=scale.remaining&&
  Number.isSafeInteger(w.cache)&&w.cache>=0&&w.cache<=(d.effects.includes('cache')?scale.cost:0);
}
export function currentWonder(s,a,key,seconds=0){
 const w=s[key]?.[a]?.wonder;
 if(!w||w.remaining<1||w.until<=s.time||w.until-s.time<seconds)return;
 const z=power(s,a,key,w.id);
 if(z)return {name:z.d.name,ability:z.d.ability,actions:[...z.d.actions],...w};
}
export function wonderOpens(s,a,key,effect,seconds){
 const w=s[key]?.[a]?.wonder;
 return !!w&&w.remaining>0&&w.until>s.time&&w.until-s.time>=seconds&&!!power(s,a,key,w.id)?.d.effects.includes(effect);
}
export function validWonderTarget(key,l,p){
 const t=l?.identity?.traits?.[p.subject];
 return !!l?.groupedAptitude&&!!t&&all.has(p.subject)&&p.kind===kind(key)&&p.seconds===(p.recite?60:8)&&p.dc===8&&
 Object.keys(p).every(x=>['law','kind','subject','seconds','dc'].includes(x)||x==='recite'&&key===M&&p.recite===true&&all.get(p.subject).effects.includes('pilgrim'));
}
export function sacredWonderCandidates(s,a){
 const out=[];
 if(!alive(s,a))return out;
 for(const c of s.actors[a].living.development?.constitutions??[]){
  if(c.expression!=='expressed'||!controlKnown(s,a,c.id)||!all.has(c.id))continue;
  const key=c.nativeLaw==='covenant-v1'?C:M,z=power(s,a,key,c.id);if(!z)continue;
  const m=z.m,recite=!!currentWonder(s,a,key);
  if(recite&&(key!==M||m.wonder.id!==c.id||!wonderOpens(s,a,key,'pilgrim',60)))continue;
  const p={law:m.law,kind:kind(key),subject:c.id,seconds:recite?60:8,dc:8,...(recite?{recite:true}:{})};
  out.push({key,target:{location:s.actors[a].location,progress:0,[key]:p}});
 }
 return out;
}
export function prepareWonder(s,a,key,p,modifier){
 const z=power(s,a,key,p.subject),bad={reason:key+'-capability'};
 if(!z||!controlKnown(s,a,p.subject)||!alive(s,a)||!validWonderTarget(key,z.l,p)||p.law!==z.m.law||p.recite||currentWonder(s,a,key))return bad;
 const {m,scale}=z;
 if(s.time>Number.MAX_SAFE_INTEGER-p.seconds-scale.seconds)return {reason:'overflow'};
 if(amount(m,key)<scale.cost)return {reason:key===C?'covenant-resonance':'mysticism-charge'};
 const plan={kind:p.kind,p,modifier,action:{dc:p.dc,seconds:p.seconds,cost:2}};
 if(key===M)return {...plan,charge:scale.cost};
 if(m.strain>=z.l.maxStrain)return {reason:'covenant-strain'};
 return {...plan,cru:scale.cost,strain:1};
}
// Resolve only the declared, localised action. A recitation never petitions a
// patron, uses a remote temple's environment, or grants a blessing or proof.
export function wanderingRecitation(s,a,m,p){
 if(!m||p.subject!==m.wonder?.id||p.law!==m.law||!validWonderTarget(M,s.mysticismLaws[m.law],p)||!p.recite||
    !wonderOpens(s,a,M,'pilgrim',p.seconds))return;
 const known=s.actors[a].knowledge;
 const site=m.site??Object.keys(s.mysticismSites??{}).find(k=>s.mysticismSites[k].law===m.law&&known.includes(s.mysticismSites[k].fact));
 const shrine=s.mysticismSites?.[site];
 if(!shrine||!known.includes(shrine.fact)||!alive(s,shrine.patron)||m.patron&&shrine.patron!==m.patron)return;
 return {law:m.law,site,kind:'study-liturgy',amount:2,dc:p.dc,seconds:p.seconds};
}
export function activateWonder(s,a,key,p,success){
 const {m,d,scale}=power(s,a,key,p.subject);
 if(!success)return {name:d.name,activated:false};
 m.wonder={id:p.subject,remaining:scale.remaining,until:s.time+scale.seconds,cache:d.effects.includes('cache')?scale.cost:0};
 return {name:d.name,activated:true,...m.wonder};
}
// Never repeat a finite pulse for every round of an aggregate exercise.
// A player can still perform the ordinary exercise while the imprint lasts.
export function preparePulse(s,a,key,p){
 if(!p||p.reason||!p.action||p.source&&p.source!==a)return p;
 const w=currentWonder(s,a,key,p.action.seconds);
 if(!w||!w.actions.includes(p.kind)&&!p.wandering)return p;
 const z=power(s,a,key,w.id);
 p.wonderId=w.id;
 delete p.sustainedRemaining;
 if(z.d.effects.includes('mercy')&&p.kind==='perform-miracle'&&p.heal>0&&p.patient){
  const h=s.actors[p.patient].living.health;
  // Native and lineage healing are already in the plan.
  const missing=Math.max(0,h.maxHp-h.hp);
  p.heal=Math.min(missing,p.heal+Math.ceil(p.heal*z.scale.potency/(80+z.scale.potency)));
 }
 return p;
}
function grow(m,l,groups,count){
 const found=[],open=new Set(m.open);
 for(const group of groups){
  if(!group||['core','sovereignty'].includes(group))continue;
  let n=0;
  for(const [id,v] of Object.entries(l.positions)){
   if(v.group!==group||v.minimum>m.proofs.length||open.has(id)||!v.requires.every(k=>open.has(k)))continue;
   open.add(id);found.push(id);
   if(++n===count)break;
  }
 }
 m.open.push(...found);
 return found;
}
// The existing native action has already been settled. Consume one pulse on
// every attempt. A failed invocation or technique earns no secondary effect.
export function settlePulse(s,a,key,p,ok,principles,capacity,restoreStamina){
 if(!p.wonderId)return {};
 const z=power(s,a,key,p.wonderId),w=z?.m.wonder;
 if(!w||w.id!==p.wonderId||w.until<s.time||w.remaining<1)return {};
 const {m,d,l,scale}=z,h=s.actors[a].living.health,n=scale.potency,has=k=>d.effects.includes(k);
 const result={name:d.name,remaining:--w.remaining};
 if(!w.remaining)delete m.wonder;
 if(!ok)return {wonderPulse:result};
 const energy=key===C?'cru':'charge',paid=p[energy]??0;
 if(has('cache')&&w.cache){
  const recovered=Math.min(w.cache,capacity()-m[energy],Math.ceil(scale.cost/2));
  if(recovered>0){m[energy]+=recovered;w.cache-=recovered;result.unsealed=recovered;}
 }
 if(has('echo')&&paid>1&&!p.sacredProof&&!p.proof&&!p.contribute&&!p.share&&!p.intensiveCultivation){
  const recovery=Math.min(Math.floor(paid/4),capacity()-m[energy],Math.ceil(n/8));
  if(recovery>0){m[energy]+=recovery;result.echo=recovery;}
 }
 if(has('reversal')&&p.kind==='regulate'){
  const gain=Math.min(p.relief??0,capacity()-m.cru,Math.ceil(n/3));
  if(gain>0){m.cru+=gain;result.reversal=gain;}
 }
 if(has('calm')&&m.strain>0){result.released=Math.min(m.strain,Math.ceil(n/4));m.strain-=result.released;}
 if(has('body')&&h.hp>0&&h.hp<h.maxHp){
  result.mended=Math.min(h.maxHp-h.hp,Math.ceil(h.maxHp*n/(500+6*n)));
  h.hp+=result.mended;
 }
 if(has('breath')&&h.stamina<h.maxStamina){
  result.breath=Math.min(h.maxStamina-h.stamina,Math.ceil(h.maxStamina*n/(900+8*n)));
  restoreStamina(h,result.breath);
 }
 if(key===C){
  const groups=new Set(d.effects.filter(k=>['axis','facet','link','node','channel','chamber'].includes(k)));
  if(has('mirror')&&p.kind==='open-position')groups.add(l.positions[p.p.subject]?.group);
  if(groups.size){
   const opened=grow(m,l,groups,Math.min(6,1+Math.floor(n/30)));
   if(opened.length)result.opened=opened;
   // Once a branch is saturated its formation pressure can discharge
   // through the bearer's already open Nexus instead of granting a proof.
   else if(m.strain>0){
    result.overflowRelief=Math.min(m.strain,Math.ceil(n/6));
    m.strain-=result.overflowRelief;
   }
  }
 }
 if(has('study')){
  const r=m.proofs.length,subject=key===C?principles[r-1]:r;
  const required=key===C?subject&&(l.studyRequirements?.[subject]??l.study):l.liturgyRequirements?.[r];
  if(required){
   const ledger=key===C?m.study:(m.liturgy??=[]);
   const gain=Math.min(required-(ledger[subject]??0),Math.ceil(n*Math.min(60,p.action.seconds)+required*n/(5000+250*n)));
   if(gain>0){ledger[subject]=(ledger[subject]??0)+gain;result.practice={subject,gain};}
  }
 }
 return {wonderPulse:result};
}
