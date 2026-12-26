// A body can deliver several different motions. A method belongs to an
// attained anatomy, never to everyone of a given field rank. Uses, wounds,
// recovery and impact stay on the ordinary natural-strike path.
import {beastBand} from './beast-ranks.mjs';
import {contested,progress} from './skill-practice.mjs';

// [required organ, short motion, extended motion, extended channel, reach]
const motions=[
 ['wings','Downstroke','Thunderhead Shear','magical',38],
 ['fins','Undertow','The Inverted Sea','magical',46],
 ['roots','Heaving Earth','The Root Beneath the Road','kinetic',18],
 ['jaws','Lockjaw','Mountain Splitting Howl','magical',24],
 ['claws','Raking Pass','Sickle Moon','kinetic',7],
 ['antlers','Crown Toss','Ghosts of the Thicket','spiritual',19],
 ['horns','Hollow Knock','Stampede of Echoes','magical',27],
 ['tail','Blindside Lash','Broken Crescent','kinetic',11],
 ['branches','Falling Bough','Orchard of Spears','kinetic',16],
 ['breath-organ','Frost Hiss','Polar Curtain','magical',60],
 ['eyes','Flint Glare','Prison of Facets','spiritual',21],
 ['carapace','Shell Ram','Shattered Shoal','kinetic',9],
 ['beak','Hook and Turn','Gale Needle','magical',35],
 ['tendrils','Coil','A Thousand Hooks','kinetic',12]
];
// Short organ motions and their projections have different openings.
// Force, preparation, spend and recovery are a trade-off even for a
// creature that carries several working weapons on the same body.
const motionPrices={
 wings:[-3,-1,-1,2],fins:[1,1,0,-2],roots:[6,3,2,5],jaws:[5,2,1,3],
 claws:[2,1,0,-1],antlers:[4,2,1,1],horns:[7,3,2,5],tail:[-2,0,-1,0],
 branches:[-1,0,0,-2],'breath-organ':[3,3,0,5],eyes:[-4,-1,-1,-2],
 carapace:[8,4,2,4],beak:[-1,0,-1,0],tendrils:[-2,-1,0,-1]
};
const lines=[
 // First two are anatomy-specific. For the rest choose a single compatible
 // organ. The two branches trade initiative and reach for staying power.
 ['flick',1,null,14,3,2,7],
 ['cast',2,null,27,9,5,19],
 ['pounce',3,'pursuit',38,12,3,16,'Hunt Below the Horizon','kinetic',9],
 ['retort',3,'shelter',44,11,6,20,'The Unbroken Shore','kinetic',5],
 ['pressure',4,null,53,19,7,32,'Voice of the Old Range','spiritual',36],
 ['pierce',5,'pursuit',67,26,4,38,'Daybreak Fang','kinetic',12],
 ['surge',5,'shelter',78,27,8,43,'Return the Mountain','magical',32],
 ['pulse',6,null,80,31,6,49,'Worldheart Pulse','kinetic',24],
 ['star',7,null,89,37,9,57,'A Star Falls Sideways','magical',92],
 ['zenith',8,'pursuit',104,48,6,74,'Devour the Distance','spiritual',48],
 ['vault',8,'shelter',116,46,12,78,'The Last Vault Opens','kinetic',36]
];
export const techniqueKey=k=>typeof k==='string'&&k.startsWith('feral-art-');
export function beastMethods(s,a){
 const actor=s.actors[a],w=actor?.wildlife,band=beastBand(s,a);
 if(!w||!band||!s.embodiedAscension||actor.living?.origin!=='wildlife')return [];
 const organs=motions.filter(([k])=>w.anatomy.includes(k));
 if(!organs.length){
  const core=['trunk','heartwood','legs','torso','head','core','scales'].find(k=>w.anatomy.includes(k));
  if(!core)return [];
  organs.push([core,'Shudder','Earth Tremor','kinetic',6]);
 }
 const branch=s.beastAscents[a].branch,methods=[];
 for(const [kind,minimum,route,base,cost,seconds,recovery,title,element,range] of lines){
  if(band<minimum||route&&branch!==route)continue;
  const short=kind==='flick',wide=kind==='cast';
  for(const [part,tap,sweep,channel,reach] of short||wide?organs:[organs[0]]){
   const key='feral-art-'+kind+'-'+part;
   const name=short?tap:wide?sweep:title;
   const [power,price,windup,rest]=(short||wide)&&motionPrices[part]||[0,0,0,0];
   const kindOfImpact=element??(short?(part==='breath-organ'?'magical':part==='eyes'?'spiritual':'kinetic'):channel);
   const ability={name,part,channel:kindOfImpact,reach:range??(short?2:reach),
    damage:base+power,cost:cost+price,seconds:seconds+windup,recovery:recovery+rest};
   methods.push({key,species:w.species,minimum,ability});
  }
 }
 return methods;
}
export function beastMethod(s,a,key){
 if(techniqueKey(key))return beastMethods(s,a).find(x=>x.key===key);
}
// Distinguish experience with this precise motion from practice in every
// other strike. Use the shared contested learning curve, ignore paid misses
// against trivial challenges and exclude another being controlling the body.
export function beastPractice(s,a){
 const byMethod=new Map();
 for(const h of Object.values(s.history??{})){
  const r=h.result,e=r?.evolvedAbility;
  if(e?.actor!==a||!techniqueKey(e.form)||r.status!=='committed'||r.possessedAction||r.combat?.kind!=='strike'||
     r.combat.interrupted||!contested(r))continue;
  const k=r.npcAction?.targetId??h.encounterAction?.targetId??r.combat.targetId,t=s.targets[k];
  if(t?.context?.actorId!==a||t.combat?.naturalForm!==e.form)continue;
  const v=byMethod.get(e.form)??{skill:e.form,successes:0,setbacks:0};
  if(r.combat.hit)v.successes++;else v.setbacks++;
  byMethod.set(e.form,v);
 }
 return new Map([...byMethod].map(([k,v])=>[k,progress(v)]));
}
export function methodTarget(s,a,opponent,{key,ability:p}){
 const actor=s.actors[a],b=s.actors[opponent];
 const positioned=actor.combatCoordinates&&b?.combatCoordinates;
 return {location:actor.location,progress:0,context:{actorId:a,description:p.name,dc:1,cost:p.cost,seconds:p.seconds,uses:1,
   requiresKnowledge:[],successFacts:[]},
  combat:{kind:'strike',naturalForm:key,opponent,requires:[p.part],damage:p.damage,damageKind:p.channel,
   ...(positioned?{reach:p.reach}:{}),repeatable:true,fatal:false}};
}
