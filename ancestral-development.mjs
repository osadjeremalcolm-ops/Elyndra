// Consequential choices, never an automatic conversion on load, birthdays,
// advancement, creation, party changes or entering somebody else's territory.
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {ancestralGift,beastAncestry,naturalCapabilities,raceOf,isPersonified} from './species.mjs';
import {ancestryEvidence,followersOf} from './ancestry-evidence.mjs';
import {regionAt,worldAnnihilated,restoreHabitat} from './world-scope.mjs';
import {personificationEvidence,biologicalBeast} from './biological-evolution.mjs';
import {activeGift,beastified,feralRush} from './ancestral-gifts.mjs';
import {culturalRecord} from './cultural-life.mjs';

const prices={
 personify:[900,24],beastify:[6,12],recede:[6,0],invoke:[6,8],remember:[60,3],temper:[90,5],lend:[30,6],withdraw:[1,0],evolve:[600,25],restore:[180,12]
};
const control=['Hold the first surge steady','Carry it through a familiar discipline','Release it without disturbing the next breath'];
const idFor=(actor,revision,kind,leader)=>'ancestry-'+kind+'-'+createHash('sha256')
 .update(JSON.stringify([actor,revision,kind,leader])).digest('hex').slice(0,32);
const available=(s,id)=>s.actors[id]?.living?.health?.hp>0&&!s.actors[id].possession&&!s.lifecycles?.[id]?.death&&!s.reincarnations?.[id];
const nearby=(s,left,right)=>available(s,left)&&available(s,right)&&s.actors[left].location===s.actors[right].location;
const pledged=(s,k,end)=>s.ancestralGifts?.[k]?.pledge?.until>end?s.ancestralGifts[k].pledge.leader:undefined;
function record(s,id){
 const body=s.actors[id].living;
 const gift=ancestralGift(body,s);
 // No invented beast history or access to another creature's ability.
 if(raceOf(body)==='beastfolk'&&!beastAncestry(body,s)&&!naturalCapabilities(body,s).length)return;
 return gift;
}
function testsFor(s,id,gift,e,level,depth,habitat){
 const tests={adult:e.adult,control:level===3};
 switch(gift.route){
  case 'grove':return {...tests,experience:e.wisdom>=3,culturalBreadth:e.cultures>=2,attainment:depth>=3,livingHabitat:habitat};
  case 'warband':{
   const supporters=followersOf(s,id).filter(k=>nearby(s,id,k)&&pledged(s,k,s.time+prices.evolve[0])===id);
   return {...tests,foes:e.combat>=3,attainment:depth>=3||e.practice>=60,leadership:e.leadership>=3,support:supporters.length>=3};
  }
  case 'study':return {...tests,experience:e.wisdom>=2,attainment:depth>=3||e.practice>=60};
 }
}
function target(s,id,kind,description,leader){
 const [seconds,stamina]=prices[kind],actor=s.actors[id];
 const targetId=idFor(id,s.revision,kind,leader);
 if(Object.hasOwn(s.targets,targetId)||actor.living.health.stamina<stamina||
    !Number.isSafeInteger(s.time+seconds+3600))return;
 return {actorId:id,intent:'attempt',targetId,kind,description,seconds,stamina,...(leader?{leader}:{})};
}
// The authorised sheet needs neither a history walk nor anyone else's
// pledge, remembered accounts, qualifications or unchosen future form.
export function giftStatus(s,id){
 const g=s.ancestralGifts?.[id];
 if(!g)return {};
 const active=activeGift(s,id),rush=feralRush(s,id),left=(g.pledge?.until??0)-s.time;
 return {...(g.personified?{personified:true}:{}),...(rush?{feralRemaining:rush}:{}),...(g.evolved?{ancestralForm:g.evolved}:{}),
  ...(g.control?{giftControl:g.control}:{}),
  ...(active?{giftActive:{name:g.learned?'Practised recall':g.beastForm?'Beastification':record(s,id)?.name,remaining:active.until-s.time}}:{}),
  ...(left>0?{pledgeRemaining:left}:{})};
}
export function ancestralDevelopment(s,id){
 if(!Object.hasOwn(s.actors,id))throw Error('unknown actor');
 const a=s.actors[id],l=a.living,h=l?.health;
 const g=s.ancestralGifts?.[id]??{},gift=record(s,id),active=activeGift(s,id);
 const options=[],level=g.control??0,ready=available(s,id)&&Number.isSafeInteger(h.stamina)&&!s.spirits?.[id]?.artifact;
 const add=(kind,description,leader)=>{
  if(!ready||!['withdraw','recede'].includes(kind)&&h.injuries.some(i=>i.blocks?.includes('exertion')))return;
  const row=target(s,id,kind,description,leader);
  if(row)options.push(row);
 };
 const view={options,...(active?{active}:{}),...(g.evolved?{form:g.evolved}:{})};
 if(a.wildlife){
  const evidence=personificationEvidence(s,id);
  if(evidence.biological){
   view.beast={...evidence,personified:isPersonified(a),species:a.wildlife.species,anatomy:[...a.wildlife.anatomy]};
   if(!active&&evidence.eligible)add('personify','Take a Beastfolk body and keep the living beast line');
  }
 }
 // A deliberate mnemonic is learned from experience. Humans have no
 // automatic ancestry bonus. A learner never receives the teller's gift.
 const remembers=a.knowledge.some(k=>culturalRecord(k)&&s.world?.facts[k]?.kind==='fact'&&s.world.facts[k].discovery==='narrative'&&!s.world.facts[k].method);
 if(!active&&remembers&&raceOf(l))add('remember','Use a remembered custom to focus the senses');
 if(!gift)return view;
 const e=ancestryEvidence(s,id),depth=Math.max(0,...e.disciplines.map(x=>x.stage));
 const region=regionAt(s,a.location),b=s.biospheres?.[region];
 const habitat=!!b&&b.capacity>0&&!worldAnnihilated(s,region)&&Object.values(b.populations).some(n=>n>0);
 const loan=pledged(s,id,s.time);
 if(loan)add('withdraw','Withdraw the offered strength',loan);
 // Do not pledge and spend the same power. Each contributor decides
 // separately, has to be present, and remains free to withdraw.
 if(gift.route==='warband'&&!loan&&!active&&e.adult){
  const seen=new Set();
  for(const org of Object.values(s.organisations??{})){
   if(!org.members[id])continue;
   for(const leader of Object.keys(org.members)){
    if(leader===id||seen.has(leader)||!nearby(s,id,leader)||s.ancestralGifts?.[leader]?.evolved||
       raceOf(s.actors[leader].living)!==raceOf(l))continue;
    seen.add(leader);
    if(followersOf(s,leader).includes(id))add('lend','Offer strength to '+s.actors[leader].living.name,leader);
   }
  }
 }
 const folk=raceOf(l)==='beastfolk';
 // A deliberately recalled custom can serve as a grounding rhythm.
 // Starting this way spends the recall instead of stacking its insight.
 const grounded=folk&&!!g.learned&&g.until>s.time+prices.beastify[0]&&level<3;
 if((!active||grounded)&&!loan&&(gift.route!=='grove'||habitat)){
  if(folk)add('beastify',(grounded?'Use the remembered rhythm to transform':'Release the beast form')+
   (level<3?' · '+rushSeconds(level,grounded)+' s of lost precision':''));
  else add('invoke','Call upon '+gift.name);
 }
 if(beastified(s,id)){
  view.rushRemaining=feralRush(s,id);
  add('recede','Let the beast form subside');
 }
 if(folk)view.beastification={control:level,initialRush:rushSeconds(level,grounded),grounded,retained:naturalCapabilities(l,s),
  ...(beastAncestry(l,s)?{origin:beastAncestry(l,s)}:{})};
 const guided=view.beast?.depth>=1||depth>=1||e.practice>=10||e.wisdom>=1;
 const experienced=view.beast?.depth>=2||depth>=2||e.practice>=30||e.combat>=1||e.wisdom>=2;
 if(active&&!g.learned&&!g.trained&&level<3&&active.until>s.time+prices.temper[0]&&
   (!level||level===1&&guided||level===2&&experienced))add('temper',folk?['Recover a deliberate breath','Keep the original gait steady','Hold a precise shape through the surge'][level]:control[level]);
 const checks=gift.evolution&&!g.evolved?testsFor(s,id,gift,e,level,depth,habitat):undefined;
 if(checks&&!active&&!loan&&Object.values(checks).every(Boolean))add('evolve','Take the form of '+gift.evolution);
 if(g.evolved&&gift.route==='grove'&&b?.habitatMaximum>b?.capacity&&!worldAnnihilated(s,region))
  add('restore','Guide living roots into the damaged ground');
 return {...view,gift:gift.name,control:level,evidence:e,...(loan?{pledgedTo:loan}:{}),
  ...(checks?{evolution:{name:gift.evolution,checks}}:{})};
}

// These short-lived options have no player-supplied numbers or decisions
// about other actors. Resolve them with the existing paid routine owner.
export function giftPlan(s,q){
 if(q.intent!=='attempt'||typeof q.targetId!=='string'||!q.targetId.startsWith('ancestry-')||
    q.inputs!=null||!Object.hasOwn(s.actors,q.actorId)||Object.hasOwn(s.targets,q.targetId))return;
 const option=ancestralDevelopment(s,q.actorId).options.find(x=>x.targetId===q.targetId);
 if(!option)return;
 return prepareGift(s,option);
}
export function combatGiftPlan(s,id){
 const option=ancestralDevelopment(s,id).options.find(x=>x.kind==='invoke'||x.kind==='beastify'&&s.ancestralGifts?.[id]?.control===3);
 if(option)return prepareGift(s,option);
}
function prepareGift(s,option){
 const {actorId,description,seconds}=option;
 return {option,target:{location:s.actors[actorId].location,progress:0,physical:{effort:'none',...(['withdraw','recede'].includes(option.kind)?{}:{requires:['exertion']})},
  context:{actorId,description,seconds,cost:0,uses:1,requiresKnowledge:[],successFacts:[]}}};
}
const rushSeconds=(control,grounded=false)=>Math.ceil([90,45,15,0][control]/(grounded?2:1));
function update(rows,x,gift){
 const {actorId:id,kind,at,leader}=x,g=rows[id]??={};
 switch(kind){
  case 'personify':g.personified={species:x.species,form:x.morph};break;
  case 'recede':g.until=at;delete g.beastForm;delete g.feralUntil;break;
  case 'beastify':case 'invoke':case 'remember':{
   if(kind==='beastify'){
    g.beastForm=true;g.feralUntil=at+rushSeconds(g.control??0,g.learned&&g.until>at);
   }else {delete g.beastForm;delete g.feralUntil;}
   const learned=kind==='remember';
   g.effect=learned?'insight':gift.effect;
   g.until=at+(learned?600:300+60*(g.control??0));
   g.learned=learned;g.trained=false;
   break;
  }
  case 'temper':g.control=(g.control??0)+1;g.trained=true;break;
  case 'lend':g.pledge={leader,until:at+3600};break;
  case 'withdraw':delete g.pledge;break;
  case 'evolve':
   g.evolved=gift.evolution;
   for(const row of Object.values(rows))if(row.pledge?.leader===id)delete row.pledge;
   break;
 }
}
export function settleGift(n,option){
 const {actorId,kind,targetId,leader}=option,gift=record(n,actorId);
 const x={actorId,targetId,kind,at:n.time,...(leader?{leader}:{})};
 if(kind==='beastify'&&n.ancestralGifts?.[actorId]?.learned&&n.ancestralGifts[actorId].until>n.time)x.grounded=true;
 if(kind==='personify'){
  // One identity, one living health owner, one reserved member of the
  // species. No automatic enrolment, relocation or change of controller.
  const actor=n.actors[actorId];
  x.species=actor.wildlife.species;x.morph=n.biologicalForms?.[actorId]?.form??x.species;
  actor.living.race='beastfolk';actor.living.beastOrigin=x.species;
 }
 if(kind==='restore'){
  const area=regionAt(n,n.actors[actorId].location);
  x.region=area;x.restored=restoreHabitat(n.biospheres[area],1);
 }
 update(n.ancestralGifts??={},x,gift);
 const g=n.ancestralGifts[actorId];
 if(kind==='beastify')x.feralUntil=g.feralUntil;
 if(['invoke','remember','beastify'].includes(kind))Object.assign(x,{effect:g.effect,until:g.until});
 if(kind==='evolve')x.form=g.evolved;
 if(kind==='temper')x.control=g.control;
 return x;
}

// Validate the small derived index along with the normal receipt walk.
// Do not re-run checks, spend resources again or demand that a historical
// warband, teacher, gathering or habitat still exists today.
export function validateGifts(s,results){
 if(!results.length&&!Object.hasOwn(s,'ancestralGifts'))return;
 const records={},bad=()=>{throw Error('invalid ancestral development');};
 for(const r of results.sort((a,b)=>a.revision-b.revision)){
  const x=r.ancestry,{actorId:id,kind,leader,at,targetId}=x??{},t=s.targets[targetId];
  if(!Object.hasOwn(prices,kind)||!Object.hasOwn(s.actors,id)||!Number.isSafeInteger(at)||at<r.elapsed||at>s.time||
     !r.success||r.roll!==null||r.elapsed!==prices[kind][0]||(r.staminaDelta??0)!==-prices[kind][1]||
     idFor(id,r.revision-1,kind,leader)!==targetId||t?.context?.actorId!==id||t.progress!==1||t.context.uses!==0||
     t.context.seconds!==r.elapsed||t.physical?.effort!=='none')bad();
  const gift=record(s,id),old=records[id]??{};
  if(kind!=='remember'&&!gift)bad();
  if(kind==='personify'){
   const a=s.actors[id];
   if(!isPersonified(a)||x.species!==a.wildlife.species||old.personified)bad();
   let m=s.biologicalForms?.[id];
   while(m&&m.revision>=r.revision)m=m.prior;
   if(!biologicalBeast(s,id))bad();
   if(m){if(m.form!==x.morph)bad();}
   else if(x.morph!==x.species||!Object.values(s.history).some(h=>{
    const b=h.result.beastRise;
    const origin=h.result.world?.beastHistory?.[id];
    return h.result.revision<r.revision&&(origin?.band>=2&&!origin.form||
     b?.actorId===id&&b.kind==='rise'&&b.band===2&&b.form===x.species);
   }))bad();
  }
  if(['recede','beastify'].includes(kind)&&(raceOf(s.actors[id].living)!=='beastfolk'||
     s.actors[id].wildlife&&!old.personified))bad();
  if(kind==='recede'&&(!old.beastForm||!(old.until>at-r.elapsed)))bad();
  const grounded=kind==='beastify'&&!!old.learned&&old.until>at&&(old.control??0)<3;
  if(grounded!==(x.grounded===true))bad();
  if(!grounded&&['personify','beastify','invoke','remember','lend','evolve'].includes(kind)&&old.until>at-r.elapsed)bad();
  if(['invoke','lend','evolve'].includes(kind)&&old.pledge?.until>at-r.elapsed)bad();
  if(!['lend','withdraw'].includes(kind)&&leader!==undefined)bad();
  if(kind==='temper'&&(old.trained||old.learned||!(old.until>at)||(old.control??0)>=3))bad();
  if(kind==='evolve'&&(!gift.evolution||x.form!==gift.evolution||old.evolved||old.control!==3))bad();
  if(kind==='lend'&&(!Object.hasOwn(s.actors,leader)||id===leader||gift.route!=='warband'))bad();
  if(kind==='withdraw'&&old.pledge?.leader!==leader)bad();
  if(kind==='restore'&&(!old.evolved||gift.route!=='grove'||![0,1].includes(x.restored)))bad();
  update(records,x,gift);
  const row=records[id];
  if(kind==='beastify'&&row.feralUntil!==x.feralUntil)bad();
  if(kind==='temper'&&row.control!==x.control||['invoke','remember','beastify'].includes(kind)&&(row.until!==x.until||row.effect!==x.effect))bad();
 }
 if(!isDeepStrictEqual(records,s.ancestralGifts))bad();
}
