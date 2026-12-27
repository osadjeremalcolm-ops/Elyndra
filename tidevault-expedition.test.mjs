import {test} from 'node:test';
import assert from 'node:assert/strict';
import {inspectCombatComposition,inspectNpcCombatPreparation,validate} from './engine.mjs';
import {combatPassages} from './combat-timing.mjs';
import {activeBeastManifestation,utilityView} from './beast-utility.mjs';
import {personalManifestations} from './personal-manifestations.mjs';
import {accepted,foe,ready,recruit,budget} from './tidevault-fixture.mjs';
import {captain,aim,release} from './tidevault-company.mjs';

const stroke=(id,name,kind,attributes,tempo,investment)=>({id,name,
 composition:{[kind]:{...attributes,opponent:'$opponent',tempo,investment}}});
const hand=(id,name,tempo,investment)=>stroke(id,name,'martialStrike',{technique:'mc-primordial',application:'primordial'},tempo,investment);
const heat=(id,name,tempo,investment)=>stroke(id,name,'arcaneCast',{spell:'academy-circuit-20',application:'heat'},tempo,investment);
const song=(id,name,form,tempo,investment)=>stroke(id,name,'soulCast',{form},tempo,investment);
const seam=(id,name,application,tempo,investment)=>stroke(id,name,'spatialCast',{anchor:'coast',application},tempo,investment);
const claw=(id,name,tempo,investment)=>stroke(id,name,'genesisCombat',{},tempo,investment);

// The GM chooses how each captain fights. A response is a real composition,
// including the native cost, not a free damage rider for the description.
const captains={
 martial:{
  name:'Uren Bellhand',personality:{ambition:88,caution:42,diligence:94,sociability:83,compassion:66},
  history:'Uren drove bronze piles into the sea floor with his bare heels. He wants to hear a bell ring on the bottom of the ocean. The bell is already down there. Nhalor swallowed it.',
  design:{name:'The Diver’s Belfry',appearance:'An inverted bronze bell hangs around his ribs. The clapper follows his spine. When he plants his feet the sea goes quiet.',
   principle:'Set the bell against the blow, swing the clapper through the hips, and let the returning hand strike the opposite wall.',
   responses:[{id:'bell',name:'Set the rim',composition:{martialCounter:{technique:'mc-primordial',against:'kinetic',investment:2}}},
    hand('beat','Sound the bronze','committed',2),hand('peal','Wake the drowned city','heavy',4),
    stroke('echo','Bell across the water','martialStrike',{technique:'mc-external',application:'projection'},'quick',1)]},
  select:({fresh,blocked})=>fresh?['beat']:blocked?['peal','beat']:['peal','beat','echo'],guard:'bell'},
 arcane:{
  name:'Sefra Glasswife',personality:{ambition:98,caution:16,diligence:80,sociability:35,compassion:28},
  history:'The court smashed Sefra’s glass menagerie to mint lenses for a war. She means to cast the sea itself into a single beast too big for a king to own. She will spend a furnace in one breath for the first clean impression.',
  design:{name:'The Menagerie at White Heat',appearance:'A procession of molten animals marches out of her glassblower’s pipe. The smallest run along the sloping backs of the largest.',
   principle:'Draw the furnace into hollow bodies. A thin shell bursts on the surface. A thick one carries its heat through the wave.',
   responses:[heat('fox','Red foxes on the foam','quick',1),heat('stag','Stag of a hundred spines','committed',2),
    heat('bull','The white bull enters the kiln','heavy',3),{id:'pane',name:'Blow a mirror',composition:{arcaneCast:{spell:'academy-circuit-20',application:'heat',investment:2}}}]},
  select:({fresh,guarded})=>fresh?['fox']:guarded?['stag','fox']:['bull','stag','fox'],guard:'pane'},
 soul:{
  name:'Vey of the Empty Seat',personality:{ambition:49,caution:79,diligence:99,sociability:19,compassion:92},
  history:'Vey sang the names of missing crews until one of them answered from inside a whale. He collects unfinished songs. He waits for the hull to stop vibrating before singing the last note.',
  design:{name:'Choir of the Capsized',appearance:'An upside-down galley rises through the sea. Each empty bench sings in the voice of the last person who sat there.',
   principle:'Send a single voice ahead to find a hollow. Hold one note through the reply. Bring every bench into unison when the shell opens.',
   responses:[song('lead','The bowman calls','primordial','quick',1),song('oars','Oars in time','primordial','committed',2),
    song('roll','All hands answer','primordial','heavy',4),{id:'hush',name:'An empty bench',composition:{soulCast:{form:'primordial',investment:2}}}]},
  select:({fresh,guarded})=>fresh?['lead']:guarded?['roll','oars','lead']:['roll','lead'],guard:'hush'},
 dimensional:{
  name:'Inka Nine Knots',personality:{ambition:77,caution:69,diligence:90,sociability:97,compassion:48},
  history:'Inka smuggled nine fishing villages through a blockade inside a single net. She wants every customs house on this coast to go bankrupt. Her nets pull hardest when a fish turns away.',
  design:{name:'No Customs Beyond This Knot',appearance:'Every knot in a green fishing net opens onto the same white pebble. The far shore shows through the holes.',
   principle:'Hold one shore fixed. Let the catch swim into the slack and fold the furthest knot onto the nearest one.',
   responses:[seam('cast','Throw the slack','weave','quick',2),seam('net','Wind the coast in','weave','heavy',4),
    seam('fold','Haul both shores together','fold','heavy',3),
    {id:'slack',name:'Pay out a mile',composition:{spatialCast:{anchor:'coast',application:'weave',against:'kinetic',investment:1}}}]},
  select:({fresh,guarded,blocked})=>fresh?['cast']:!guarded||blocked?['fold','cast']:['net','fold','cast'],guard:'slack'},
 transmutation:{
  name:'Garra Many-Mouthed',personality:{ambition:82,caution:58,diligence:71,sociability:9,compassion:74},
  history:'Garra rebuilt her skeleton after a pearl bed collapsed on her. She wants to grow a reef that can walk away from the dredgers. She tests each new hinge against the jaws of the largest predator she can find.',
  design:{name:'The Reef That Bites Back',appearance:'Her ribs grow out through her back in nested white arches. Each arch hinges on a strip of red muscle and closes like an oyster.',
   principle:'Lock the bone arches under pressure. Contract the muscles in sequence to turn a whole reef into one snapping jaw.',
   responses:[{id:'shell',name:'Shut the reef',composition:{genesisCombat:{investment:2}}},
    claw('bite','Close the first hinge','quick',1),claw('grind','Millstone teeth','committed',2),claw('reef','Every hinge at once','heavy',4)]},
  select:({fresh,blocked})=>fresh?['grind']:blocked?['reef','bite']:['reef','grind','bite'],guard:'shell'}
};

function embark(key,company){
 let s=ready(key);
 if(company)s=recruit(recruit(s),'lancer',true);
 if(['transmutation','dimensional'].includes(key))
  s.targets.regulate={location:s.actors.a.location,progress:0,[key]:{law:s[key].a.law,
   ...(key==='dimensional'?{kind:'stabilize',effort:8}:{kind:'regulate',amount:4}),seconds:8,dc:1}};
 return captain(s,key,captains[key]);
}

function sail(key,company,ctx){
 let s=embark(key,company);
 const start=s.time,afterRevision=s.revision,leader=captains[key],initial=budget(s,key);
 const hp=id=>s.actors[id].living.health.hp;
 const live=()=>hp('a')&&hp(foe)&&![foe,'a'].some(id=>s.actors[id].combatSurrender?.until>s.time);
 const allies=company?['warden','lancer']:[];
 const record=out=>{s=out.state;return out.result;};
 const gm=(actorId,p)=>record(accepted(s,{actorId,intent:p.intent,targetId:p.targetId,...(p.inputs?{inputs:p.inputs}:{})},'gm'));
 const turn=actorId=>record(accepted(s,{actorId,intent:'npc-turn',targetId:actorId},'world'));
 const winding=id=>s.actors[id].combatRecovery?.until>s.time;
 const breathe=()=>{
  const breath=inspectNpcCombatPreparation(s,'a','gm').options.find(x=>x.targetId.startsWith('combat-breath-'));
  assert.ok(breath);
  assert.equal(gm('a',breath).combat.kind,'recover');
 };
 let last,stop,swells=0,defended=0,strikes=0;
 const choices=[];
 for(let wave=0;wave<12&&live();wave++){
  if(winding('a'))breathe();
  if(['dimensional','transmutation'].includes(key)){
   const m=s[key].a,law=s[key+'Laws'][m.law];
   if(m.strain>=(law.maxStrain??law.strain)/2){
    const r=gm('a',{targetId:'regulate',intent:'cultivate-'+key});
    assert.ok(r[key].strainDelta<0);
   }
   if(key==='transmutation'&&!s.transmutation.a.form?.remaining){
    const r=gm('a',{targetId:'form',intent:'cultivate-transmutation'});
    assert.ok(r.transmutation.gcuDelta<0);
   }
  }
  // Keep the previous defence while it lasts. Answer a witnessed
  // channel with the matching native counter. A physical brace is
  // preferable to a spiritual ward against a tail.
  if(wave&&!(s.actors.a.combatGuard?.until>s.time)){
   const counter=aim(s,key,leader.guard);
   const channel={martial:'kinetic',arcane:'magical',soul:'spiritual',dimensional:'kinetic',transmutation:'kinetic'}[key];
   if(counter.ready&&last===channel&&(key!=='transmutation'||s.transmutation.a.form.remaining>1)){
    const r=record(release(s,key,leader.guard));
    assert.ok(r.combat.established);defended++;
   }else{
    const stance=key==='arcane'&&last==='kinetic'?'evade':'hold';
    const p=inspectCombatComposition(s,'a','gm',{stance});
    if(p.ready)assert.ok(gm('a',p).staminaDelta<0);
   }
  }
  const guarded=s.actors[foe].combatGuard?.until>s.time;
  const order=leader.select({fresh:!wave,guarded,blocked:choices.at(-1)?.damage===0});
  const id=order.find(x=>aim(s,key,x).ready);
  if(!id){
   // This expedition needs passage. Once the animal swims beyond its
   // reach the crew will not give chase through a submerged reef.
   const reasons=order.map(x=>aim(s,key,x).reason);
   assert.ok(reasons.every(x=>typeof x==='string'&&x.length));
   stop=reasons.every(x=>x==='combat-out-of-reach')?'out of reach':reasons.join(', ');
   break;
  }
  const before=budget(s,key),hit=record(release(s,key,id));
  assert.ok(before>budget(s,key));strikes++;
  assert.equal(hit.combat.opponent,foe);
  choices.push({id,damage:hit.combat.damage});
  for(const actorId of allies){
   if(!live())break;
   if(!hp(actorId)||winding(actorId))continue;
   const help=inspectNpcCombatPreparation(s,actorId,'gm').tactics?.preferred;
   if(!help)continue;
   const r=turn(actorId);
   if(help.following)assert.deepEqual(r.npcAction.follow,{ally:'a',revision:hit.revision});
  }
  if(!live())break;
  // The leviathan is defending a narrow reef. It cannot raise the
  // pressure chamber on an unobserved party. Spend an entire opening on
  // Trench Resonance against heat or a tear in the water.
  if(winding(foe)&&winding('a'))breathe();
  if(winding(foe))continue;
  if(!swells&&['arcane','dimensional'].includes(key)&&!activeBeastManifestation(s,foe)){
   const call=utilityView(s,foe).find(x=>x.key==='surge-fins');
   const r=gm(foe,call);
   assert.equal(r.manaDelta,-call.cost);swells++;
   assert.ok(activeBeastManifestation(s,foe));continue;
  }
  const response=inspectNpcCombatPreparation(s,foe,'gm').tactics?.preferred;
  if(!response)continue;
  const r=turn(foe);
  if(r.combat?.opponent==='a')last=r.combat.damageKind??s.targets[r.npcAction.targetId].combat.damageKind;
 }
 const {beats:[b],mechanics}=combatPassages(s,['a',...allies,foe],{afterRevision,beats:[{throughRevision:s.revision,duration:'Until the ships clear the reef'}]});
 const contacts=b.contacts.filter(c=>c.opponent===foe),direct=contacts.filter(x=>x.actor==='a');
 const total=rows=>rows.reduce((sum,c)=>sum+c.damage,0);
 const support=b.contacts.reduce((n,x)=>n+(x.cover?.absorbed??0),0);
 const recovery=b.turningPoints.filter(x=>x.event==='recovered'&&x.actor===foe).reduce((n,x)=>n+x.hpDelta,0);
 stop??=!hp('a')?'leader fell':!hp(foe)?'reef cleared':live()?'exchange limit':'yield';
 ctx.diagnostic(JSON.stringify({key,company,stop,seconds:s.time-start,strikes,defended,swells,choices,dealt:total(direct),allies:total(contacts)-total(direct),
  covered:support,follow:contacts.filter(x=>x.follow).length,openings:contacts.filter(x=>x.opening).length,remaining:hp(foe),captain:hp('a'),recovery}));
 assert.equal(mechanics.worldSeconds,s.time-start);
 assert.equal(direct.length,strikes);assert.ok(strikes>=2&&initial>budget(s,key));
 if(company)assert.ok(contacts.some(x=>x.follow&&x.damage>0));
 else assert.equal(contacts.length,direct.length);
 assert.ok(direct.every(x=>x.method===leader.design.name&&x.application));
 assert.equal(total(contacts)-recovery,s.actors[foe].living.health.maxHp-hp(foe));
 assert.ok(b.manifestations.some(x=>x.actor==='a'&&x.name===leader.design.name));
 if(swells)assert.ok(b.manifestations.some(x=>x.actor===foe&&x.discipline==='beast'&&x.name==='Trench Resonance'));
 for(const ally of allies)assert.ok(personalManifestations(s,ally).some(x=>x.maturity==='true'));
 validate(s);
}

for(const key of Object.keys(captains)){
 test(captains[key].name+' attempts the crossing alone',ctx=>sail(key,false,ctx));
 test(captains[key].name+' leads the crossing',ctx=>sail(key,true,ctx));
}
