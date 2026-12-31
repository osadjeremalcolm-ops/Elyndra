import {controlKnown} from './lineage-awareness.mjs';
import {restoreStamina} from './physical-health.mjs';
// Living patterns are paid for once and last a finite number of contacts.
// A pattern can instead feed on successful, paid work in its own matrix.
import {genesisCapacity,metabolicCapacity} from './transmutation-refinement.mjs';
import {inheritedScale} from './inherited-might.mjs';

const patterns={};
function add(id,name,condition,test,ability,trigger,yieldTo){
 patterns[id]={name,condition,test,ability,trigger,yieldTo};
}
add('genesis-perception-heavenly','The Nerve Before the Needle','Open the first two neural channels with a clear regulatory cycle',x=>x.has('neural-channel-2')&&x.clear,
 'Feel an incoming physical blow in the nerves and step out of its path, returning breath.','kinetic','stamina');
add('genesis-perception-divine','Prophecy of the Second Pulse','Join four neural channels to the first circulatory locus',x=>x.has('neural-channel-4','circulatory-locus-1'),
 'Read the first hostile impulse. The next matching contact is nearly nullified and becomes charge.','echo','gcu');
add('genesis-architecture-heavenly','Ivory Cathedral','Open four skeletal channels and a muscular node',x=>x.has('skeletal-channel-4','muscular-node-1'),
 'An internal rib vault distributes heavy impacts and unwinds regulatory strain.','heavy','strain');
add('genesis-architecture-divine','Vault of Living Glass','Open the fourth skeletal node and fourth cellular locus',x=>x.has('skeletal-node-4','cellular-locus-4'),
 'Grow transparent bone around a hostile spell and consume the trapped magic as nourishment.','magical','metabolic');
add('genesis-regulation-heavenly','Bellows of the Undying Kiln','Settle strain to zero with four metabolic nodes open',x=>x.has('metabolic-node-4')&&x.clear,
 'Vent the heat of generating charge through a second set of lungs to restore stamina.','generate-charge','stamina');
add('genesis-regulation-divine','The Blood Runs Backward','Open an endocrine node and four circulatory nodes with no strain',x=>x.has('endocrine-node-1','circulatory-node-4')&&x.clear,
 'Reverse a spiritual shock through the bloodstream and exhale the strain.','spiritual','strain');
add('genesis-regeneration-heavenly','Garden Under Scars','Open eight regenerative loci with at least eight units of nutrition',x=>x.has('regenerative-locus-8')&&x.fed,
 'While wounded, grow a sacrificial skin from each approaching blow and take nourishment from its shedding.','wounded','metabolic');
add('genesis-regeneration-divine','Nine Lives of the Lotus','Open nine regenerative loci and an immune node',x=>x.has('regenerative-locus-9','immune-node-1'),
 'A lotus seed replaces tissue at the brink of collapse. It can turn aside an otherwise lethal hit within its capacity.','lethal','stamina');
add('genesis-adaptation-heavenly','Mantle of Winter and Ash','Open four immune channels and two respiratory nodes',x=>x.has('immune-channel-4','respiratory-node-2'),
 'Spin a temporary cocoon against environmental exposure, digesting that pressure as charge.','environment','gcu');
add('genesis-adaptation-divine','Second Skin of the Chimera','Open six immune loci and six cellular loci',x=>x.has('immune-locus-6','cellular-locus-6'),
 'Remember a damaging channel and grow a resistant hide that feeds on repeated exposure.','echo','metabolic');
add('genesis-heredity-heavenly','Ancestors at the Vein','Open four circulatory nodes while carrying at least twelve charge',x=>x.has('circulatory-node-4')&&x.charged,
 'Draw on ancestral memories during successful study to unwind strain.','study','strain');
add('genesis-heredity-divine','Crimson Family Tree','Open twelve circulatory loci and two regenerative nodes',x=>x.has('circulatory-locus-12','regenerative-node-2'),
 'Each successful restoration of an organ wakes a blood memory that refills Genesis charge.','restore-organ','gcu');
add('genesis-innovation-heavenly','A Mouth in Each Palm','Open a neural node beside two metabolic loci',x=>x.has('neural-node-1','metabolic-locus-2'),
 'A second mouth distils Genesis charge from ordinary nourishment.','nourish','gcu');
add('genesis-innovation-divine','Furnace of Borrowed Suns','Open four endocrine channels and eight metabolic loci',x=>x.has('endocrine-channel-4','metabolic-locus-8'),
 'Grow a gland that consumes hostile magic and turns it directly into charge.','magical','gcu');
add('genesis-integration-heavenly','A Choir of Lungs','Open four respiratory channels alongside four circulatory channels',x=>x.has('respiratory-channel-4','circulatory-channel-4'),
 'A linked breathing cycle closes superficial wounds each time regulation succeeds.','regulate','hp');
add('genesis-integration-divine','Twin Hearts in Counterpoint','Open six respiratory nodes and six circulatory nodes with strain settled',x=>x.has('respiratory-node-6','circulatory-node-6')&&x.clear,
 'A second heartbeat catches kinetic impact and pumps the captured force into the Genesis core.','kinetic','gcu');
add('genesis-authority-heavenly','Edict of Still Flesh','Open a neural locus with at least twelve charge and zero strain',x=>x.has('neural-locus-1')&&x.charged&&x.clear,
 'Order the body to ignore environmental pressure, quieting the regulatory cycle.','environment','strain');
add('genesis-authority-divine','No Soul May Enter','Open eight neural loci alongside four immune nodes',x=>x.has('neural-locus-8','immune-node-4'),
 'Command living tissue to reject spiritual intrusion and seize its energy for the core.','spiritual','gcu');
add('origin-genesis-body','First Cell of the World','Open the first metabolic and cellular channels without residual strain',x=>x.has('metabolic-channel-1','cellular-channel-1')&&x.clear,
 'Each new matrix opening buds a living cell that repairs lost health. No organ or scar is rewritten.','open-position','hp');
add('eyes-of-the-eternal-living-codex','Read the Unborn Page','Begin vital study with a clear regulatory cycle and an open cellular channel',x=>x.read&&x.clear&&x.has('cellular-channel-1'),
 'Read the next living pattern inside paid study and convert it into Genesis charge.','study','gcu');
add('primordial-adaptive-bloodline','The Beast That Survived Yesterday','Open three immune nodes with at least eight metabolic reserve and twelve charge',x=>x.has('immune-node-3')&&x.fed&&x.charged,
 'Remember the first pressure to strike. Harden against its return and convert each matching blow into both reserves.','echo','both');
add('heart-of-unending-renewal','Spring After the Last Breath','Join a regenerative node to a metabolic node with nutrition in reserve',x=>x.has('regenerative-node-1','metabolic-node-1')&&x.fed,
 'Turn a potentially lethal impact within the heart’s capacity into new charge and nutrition. Cannot resurrect the dead.','lethal','both');

const kind='invoke-transmutation-wonder',channels=['kinetic','environment','magical','spiritual'];
function profile(s,a,c,m){
 const b=inheritedScale(s,a,'transmutation',c),d=patterns[c.id];
 if(!b||!d)return;
 const rank=b.attained,g={heavenly:1,divine:2,supreme:3}[s.inheritanceCatalog[c.id].grade];
 const scale={duration:300+60*rank,uses:1+g+Math.floor(rank/4)+b.evolution,
  percent:Math.min(85,25+10*g+rank*2+4*b.evolution),yield:2+g+rank+b.evolution*3};
 return {d,scale};
}
export function wonder(s,a,key,c,m,l,t){
 if(key!=='transmutation'||!t)return;
 const p=profile(s,a,c,m);if(!p)return;
 const {d:{name,condition,ability,test,trigger},scale}=p;
 const met=!!test({has:(...ids)=>ids.every(id=>{const i=id.lastIndexOf('-');return Array.from({length:Number(id.slice(i+1))},(_,n)=>id.slice(0,i+1)+(n+1)).every(x=>m.open.includes(x));}),clear:m.strain===0,
  read:m.study?.vital>0,fed:m.metabolic>=8,charged:m.gcu>=12});
 return {name,condition,met,ability,scale:{...scale,trigger}};
}
function active(s,a,id){
 const m=s.transmutation?.[a],c=s.actors[a]?.living?.development?.constitutions?.find(x=>x.id===id&&x.expression==='expressed');
 return m&&c&&profile(s,a,c,m);
}
export function validGenesisWonder(s,a,m){
 if(!Object.hasOwn(m,'wonder'))return true;
 const w=m.wonder,p=active(s,a,w?.subject);
 return !!p&&Object.keys(w).every(x=>['subject','until','remaining','memory'].includes(x))&&
  Number.isSafeInteger(w.until)&&w.until>0&&w.until<=s.time+p.scale.duration&&
  Number.isSafeInteger(w.remaining)&&w.remaining>0&&w.remaining<=p.scale.uses&&
  (!Object.hasOwn(w,'memory')||p.d.trigger==='echo'&&channels.includes(w.memory));
}
export function validGenesisInvocation(l,p){
 return p.seconds===8&&p.dc===8&&Object.hasOwn(patterns,p.subject)&&!!l.identity?.traits?.[p.subject];
}
export function genesisWonderCandidates(s,a){
 const m=s.transmutation?.[a],actor=s.actors[a],out=[];
 if(m&&!(m.wonder?.until>s.time))for(const c of actor.living.development?.constitutions??[]){
  if(controlKnown(s,a,c.id)&&active(s,a,c.id))out.push({key:'transmutation',target:{location:actor.location,progress:0,
   transmutation:{law:m.law,kind,seconds:8,dc:8,subject:c.id}}});
 }
 return out;
}
export function prepareGenesisWonder(s,a,m,plan,spend){
 const subject=plan.p.subject,p=active(s,a,subject);
 if(!p||!controlKnown(s,a,subject)||m.wonder?.until>s.time||s.time>Number.MAX_SAFE_INTEGER-plan.action.seconds-p.scale.duration)return {reason:'genesis-capability'};
 return spend(5,3,2,{genesisWonder:{subject,duration:p.scale.duration,remaining:p.scale.uses},action:{...plan.action,cost:2}});
}
function release(s,a,m,w,p,limit){
 const {d,scale}=p,h=s.actors[a].living.health,l=s.transmutationLaws[m.law],delta={};
 const n=Math.min(limit,scale.yield);
 for(const field of d.yieldTo==='both'?['gcu','metabolic']:[d.yieldTo]){
  const owner=['stamina','hp'].includes(field)?h:m;
  const cap=field==='gcu'?genesisCapacity(s,a,l,m):field==='metabolic'?metabolicCapacity(s,a,l,m):field==='hp'?h.maxHp:h.maxStamina;
  const gain=field==='strain'?-Math.min(m.strain,n):Math.min(cap-owner[field],field==='hp'?Math.ceil(n*h.maxHp/100):n);
  if(gain){
   if(field==='stamina')restoreStamina(h,gain);else owner[field]+=gain;
   delta[field]=gain;
  }
 }
 if(!Object.keys(delta).length&&limit===Infinity)return;
 if(!--w.remaining)delete m.wonder;
 return {name:d.name,remaining:w.remaining,delta};
}
export function settleGenesisWonder(s,a,m,plan){
 if(plan.genesisWonder){
  const {subject,duration,remaining}=plan.genesisWonder;
  m.wonder={subject,until:s.time+duration,remaining};
  return {...m.wonder,name:patterns[subject].name};
 }
 const w=m.wonder;
 if(!w||w.until<=s.time||!s.actors[a].living.health.hp)return;
 const p=active(s,a,w.subject);
 if(p&&p.d.trigger===plan.kind)return release(s,a,m,w,p,Infinity);
}
export function interceptGenesis(s,a,plan,success){
 const m=s.transmutation?.[a],w=m?.wonder,k=success?'onSuccess':'onFailure',hit=plan?.[k],h=s.actors[a].living?.health;
 if(!w||w.until<=s.time||!hit?.damage||hit.fatal||!h?.hp)return {plan};
 const p=active(s,a,w.subject),channel=hit.damageKind??'kinetic';
 if(!p||!channels.includes(channel))return {plan};
 const {trigger}=p.d;
 if(trigger==='echo'&&!w.memory){
  w.memory=channel;
  return {plan,report:{name:p.d.name,learned:channel,remaining:w.remaining}};
 }
 const matches=trigger===channel||trigger==='wounded'&&h.hp<h.maxHp||trigger==='heavy'&&hit.damage*5>=h.maxHp||
  trigger==='lethal'&&hit.damage>=h.hp||trigger==='echo'&&channel===w.memory;
 if(!matches)return {plan};
 const cap=Math.ceil(h.maxHp*p.scale.percent/100);
 const absorbed=Math.min(cap,trigger==='lethal'?hit.damage-h.hp+1:Math.ceil(hit.damage*(trigger==='echo'?95:p.scale.percent)/100));
 if(trigger==='lethal'&&hit.damage-absorbed>=h.hp)return {plan};
 return {plan:{...plan,[k]:{...hit,damage:hit.damage-absorbed}},report:{...release(s,a,m,w,p,absorbed),absorbed,channel}};
}
