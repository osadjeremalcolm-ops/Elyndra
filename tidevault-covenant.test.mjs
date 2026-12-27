import {combatPassages} from './combat-timing.mjs';
import {captain,release} from './tidevault-company.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {ready,recruit,accepted,foe,spirit,pact} from './tidevault-fixture.mjs';
import {inspectCombatComposition,validate,inspectNpcCombatPreparation,resolveCurrent} from './engine.mjs';
import {scopeLeaves} from './world-scope.mjs';
import {historicalCovenant} from './covenant.mjs';
import {covenantSovereignConduction} from './covenant-apex.mjs';
import {spiritAttackTarget,spiritWardTarget} from './spirit-evolution.mjs';
import {nativeCapacity} from './personal-reserves.mjs';
import {growEmbodiedHealth,growEndurance} from './physical-health.mjs';
const mist='mist-echo',members=[spirit,mist],network='ferrymens-oath',law='foundation-covenant';
const coast='tidevault-abyss',world='elyndra-world',realm='elyndra-realm';
function teach(s,id,...facts){
 const a=s.actors[id];
 a.knowledge=[...new Set([...a.knowledge,...facts])];
}
function remember(s,id,actor,name,history){
 s.world.entities[id]={kind:'covenant',name,summary:history,links:[{kind:'actor',id:actor}],revision:s.revision};
 s.world.facts['fact-'+id]={entityId:id,kind:'fact',text:history,discovery:'narrative',revision:s.revision};
 for(const actor of members)teach(s,actor,'fact-'+id);
 return 'fact-'+id;
}
// Their first compacts were with each other. Those crossings ended long
// ago. They give neither authority over today's choices.
function ferryman(s,id,partner,location){
 const old=structuredClone(s),a=s.actors[id],hart=id===spirit,form=hart?'hart':'heron';
 const key='first-'+form,story=hart?'Syll once caught a falling bridge in his antlers while Neris carried the night market ashore.':'Neris folded the bridge into fog each winter so Syll could lead the drowned home.';
 const fact=remember(s,key,id,hart?'The Winter Bridge':'The River Under Ice',story);
 const proof=(suffix,text)=>{
  const k='fact-'+key+'-'+suffix;
  s.world.facts[k]={...s.world.facts[fact],text};
  for(const actor of members)teach(s,actor,k);
  return k;
 };
 const refinement=proof('vow',hart?'Syll agreed to bear only the weight of those still breathing.':'Neris demanded a feather for every name she brought back.');
 const coordination=proof('crossing',hart?'At the third toll he lifted the market free of its pilings.':'Her mist carried the last of the names through the broken arch.');
 s.covenantPacts[key]={law,initiator:id,spirit:partner,fact,duration:3600,terms:{initiator:3,spirit:3}};
 teach(s,id,s.spirits[partner].fact,'fact-range-training-'+foe);
 const m=s.covenant[id];
 Object.assign(m,historicalCovenant(s,id,{grade:7,spirit:partner,communionFact:fact,completedPact:key,
  completedMilestones:{refinement,coordination}},{registered:{actors:members,covenantPacts:[key],facts:[fact,refinement,coordination]}}));
 a.location=location;
 a.attribute=hart?44:31;a.proficiency=hart?8:6;
 a.combatCoordinates={location,x:0,y:hart?2:-2};
 const trial={location,seconds:8,dc:6,cru:8,strain:1};
 const name=hart?'Trestle Hart':'Pall Heron';
 s.spirits[id].lineage={name,potential:{name:'Ferryborn',roots:[form]},forms:{[form]:{
  name,appearance:hart?'A white stag with a ruined bridge for antlers.':'A heron whose wings trail the names of the lost.',
  proofs:{crossing:trial},trial:{...trial,cru:12},minimumGrade:7,minimumHp:100,hp:140,reserve:40,resistance:{spiritual:40},
  ...(hart?{ability:{name:'Break the Pilings',damage:560000,channel:'spiritual',cru:64,strain:3,seconds:6,reach:6}}:
   {ward:{name:'Fold the River',channel:'kinetic',capacity:480000,cru:56,strain:3,seconds:4,duration:80}})
 }}};
 growEndurance(old,s,id);growEmbodiedHealth(old,s,id);
 m.cru=nativeCapacity(s,id,'covenant');
 for(const [kind,p] of [['prove-spirit-form',{proof:'crossing'}],['evolve-spirit',{}]])
  s.targets[kind+id]={location,progress:0,covenant:{law,kind,actor:id,form,...p,seconds:8,dc:6}};
}
function crossing(){
 let s=ready('covenant');
 const location=s.actors[foe].location;
 for(const id of members)ferryman(s,id,id===mist?spirit:mist,location);
 // The far end of the ferry runs aground on a genuinely separate drowned world.
 const other='drowned-world',bank='drowned-shingle';
 for(const [id,kind,parent,name,text] of [[other,'world',realm,'Underwake','The sea here lies overhead.'],[bank,'region',other,'Far Bank','Coins rain on black shingle every time the bell rings.']]){
  const fact=remember(s,id,'a',name,text);s.world.entities[id].kind=kind;
  s.worldScopes[id]={kind,parent,fact,resistance:2,...(kind==='region'?{locations:[bank]}:{})};
 }
 s.biospheres[bank]={capacity:40,populations:{'species-genesis-silver-reed':8},abstract:true};
 const former=s.covenantNetworks['rootwater-twin-accord'];
 const fact=remember(s,network,'a','The Ferrymen’s Oath','Three ferrymen set their last bell on the Tidevault shore. Two voices must answer each toll.');
 // The shore network was integrated on an earlier voyage. The new
 // departure begins with no participants and no outstanding permissions.
 s.covenantNetworks[network]={law,owner:'a',pacts:[...former.pacts],location,fact,
  state:{formed:true,uses:1,permissions:{},joined:{}}};
 delete former.state;
 const m=s.covenant.a;
 Object.assign(m,{network,integration:network,sovereignScope:coast,worldManifestation:world,realmManifestation:realm});

 teach(s,'a',fact,...[world,realm,coast,...scopeLeaves(s,realm)].map(k=>s.worldScopes[k].fact));
 for(const id of members)teach(s,id,s.worldScopes[realm].fact,s.worldScopes[world].fact);
 const target=(kind,extra)=>({location,progress:0,covenant:{kind,law,seconds:12,dc:5,...extra}});
 s.targets.board=target('join-network',{subject:network});
 s.targets.ring=target('manifest-realm-covenant',{network,subject:realm,shelter:true});
 s.targets.answer=target('authorize-sovereignty',{network,target:'ring'});
 s.targets.releaseStrain=target('regulate',{amount:4});
 s.targets.antlers=spiritAttackTarget(s,spirit,'form-hart',foe);
 s.targets.feathers=spiritWardTarget(s,mist,'form-heron','a',location,fact);
 s.targets.greetMist={location,progress:0,social:{npc:mist,kind:'greet',seconds:3}};
 for(const id of members){
  const n=s.actors[id].agency;
  n.relationships.a={trust:82,respect:72,affection:64,fear:0,resentment:5,loyalty:60,dependence:0,compatibility:86};
  n.goals=[{id:'ferry',targetId:id===spirit?'antlers':'feathers',intent:'attempt',motive:id===spirit?'survival':'aid',priority:96,repeat:false,done:false}];
 }
 validate(s);
 for(const id of members)for(const kind of ['prove-spirit-form','evolve-spirit']){
  const t=accepted(s,{actorId:id,targetId:kind+id,intent:'cultivate-covenant'},'gm');
  assert.ok(t.result.success&&t.state.covenant[id].cru<s.covenant[id].cru);
  s=t.state;
 }
 for(const id of members)s=rite(s,id,'board');
 for(const id of members){
  const prior=s.covenant[id].cru;
  s=rite(s,id,'answer');
  assert.ok(s.covenant[id].cru<prior);
 }
 const before=s.covenant.a.cru;
 s=rite(s,'a','ring');
 assert.ok(s.covenant.a.cru<before);
 assert.equal(covenantSovereignConduction(s,'a',network,6),15);
 assert.equal(s.covenantSovereignPermissions[network],undefined);
 return s;
}
const rite=(s,id,targetId)=>accepted(s,{actorId:id,targetId,intent:'cultivate-covenant'},id==='a'&&s.actors.a.controller==='player'?'player':'gm').state;
function request(s,use){
 const principal=s.actors.a.controller==='player'?'player':'gm';
 const p=inspectCombatComposition(s,'a',principal,{covenantCombat:{...use,opponent:foe}});
 assert.ok(p.ready,p.reason);
 s=accepted(s,{actorId:'a',intent:p.intent,targetId:p.targetId,inputs:p.inputs},principal).state;
 const partners=p.authorizations??[{actorId:spirit,targetId:p.authorizationId}];
 // The GM plays the voices separately. No initial permission, even on
 // an identically named second stroke. A network needs both answers.
 if(use.network){
  assert.deepEqual(s.covenantNetworks[network].state.permissions,{});
  assert.deepEqual(partners.map(x=>x.actorId),members);
 }
 for(const {actorId,targetId} of partners){
  const before=s.covenant[actorId].cru;
  s=rite(s,actorId,targetId);
  assert.ok(s.covenant[actorId].cru<before);
 }
 if(use.network)for(const key of s.covenantNetworks[network].pacts)
  assert.equal(s.covenantNetworks[network].state.permissions[key].target,p.applicationId);
 else assert.equal(s.covenantPacts[pact].state.permission.target,p.applicationId);
 return {s,id:p.applicationId};
}
test('the Ferrymen call both banks to the Tidevault',ctx=>{
 let s=recruit(recruit(crossing()),'lancer',true);
 s=rite(s,'a','releaseStrain');
 const pledge=accepted(s,{actorId:'a',intent:'interact',targetId:'greetMist',inputs:{purpose:'request-service',target:'feathers',fact:'fact-'+network,days:1,utterance:'Neris, will you fold the river over me when the first wave breaks?'}},'player');
 assert.equal(pledge.result.social.commitment.kind,'promised');
 s=pledge.state;
 const call={network,mode:'network',tempo:'committed',investment:2};
 const toll=request(s,call),rush=request(toll.s,{pact,mode:'embodiment',tempo:'quick',investment:1});
 s=captain(rush.s,'covenant',{
  name:'Maren Ninepence',history:'Maren keeps every coin the dead leave on the ferry. She means to steal the sea back from the gods and sell it a bucket at a time.',
  personality:{caution:53,ambition:94,diligence:80,sociability:91,compassion:56},
  design:{name:'The Ferry of Stolen Seas',appearance:'An upturned ferry hangs between two antlers. Its bell drips silver coins that fall straight through the surface into the sky.',
   principle:'Syll catches a wave on his antlers. At the toll, Neris folds the far bank over it and the wave crashes into its own heart.',
   responses:[{id:'toll',name:'Ring the Far Bank',invoke:toll.id},{id:'rush',name:'Antler Through the Hull',invoke:rush.id}]}});
 const afterRevision=s.revision,start=s.time,hp=id=>s.actors[id].living.health.hp;
 const accounts={a:0,warden:0,lancer:0,[spirit]:0,[mist]:0};
 const active=()=>hp('a')&&hp(foe)&&!(s.actors[foe].combatSurrender?.until>s.time);
 const initial=hp(foe),turns=[];
 let ward=0,cover=0,follow=0;
 // Open with the toll, draw out a brace with the hart and then
 // concentrate the entire network. Stop on defeat or surrender.
 for(let i=0;i<9&&active();i++){
  for(const id of ['a',...members])if(s.covenant[id].strain>=(id==='a'?1:12))s=rite(s,id,'releaseStrain');
  let target=toll.id;
  if(i===1)target=rush.id;
  if(i>1){
   const next=request(s,{...call,investment:4,tempo:'heavy'});
   s=next.s;target=next.id;
  }
  if(i&&!(s.actors.a.combatGuard?.until>s.time)){
   const p=inspectCombatComposition(s,'a','gm',{stance:'hold'});
   assert.ok(p.ready,p.reason);
   const guard=accepted(s,{actorId:'a',intent:p.intent,targetId:p.targetId,inputs:p.inputs},'gm');
   assert.ok(guard.result.staminaDelta<0);s=guard.state;
  }
  const hit=release(s,'covenant',i===1?'rush':'toll',target);
  s=hit.state;
  assert.ok(hit.result.covenant.cruDelta<0);
  if(i===1)assert.equal(s.covenantPacts[pact].state.permission,undefined);
  else {
   assert.equal(hit.result.covenant.conductingGrade,15);
   assert.deepEqual(s.covenantNetworks[network].state.permissions,{});
  }
  accounts.a+=hit.result.combat.damage;
  const row={i,hit:hit.result.combat.damage,cru:hit.result.covenant.cruDelta};
  turns.push(row);

  for(const actorId of [...(!i?[mist,spirit]:[]),'warden','lancer',foe]){
   if(!active())break;
   if(!hp(actorId))continue;
   if(actorId===foe&&s.actors[foe].combatRecovery?.until>s.time&&s.actors.a.combatRecovery?.until>s.time){
    const breath=inspectNpcCombatPreparation(s,'a','gm').options.find(x=>x.kind==='recover');
    assert.ok(breath);
    s=accepted(s,{actorId:'a',intent:'attempt',targetId:breath.targetId},'gm').state;
   }
   if(s.actors[actorId].combatRecovery?.until>s.time)continue;
   if(!members.includes(actorId)&&actorId!==foe&&!inspectNpcCombatPreparation(s,actorId,'gm').tactics?.preferred)continue;
   const {state,result:r}=accepted(s,{actorId,intent:'npc-turn',targetId:actorId},'world');
   s=state;
   if(actorId!==foe)accounts[actorId]+=r.combat?.damage??0;
   row[actorId]=r.combat?.damage??r.combat?.kind??r.covenant?.kind;
   if(members.includes(actorId)){
    assert.equal(r.covenant.kind,actorId===mist?'spirit-ward':'spirit-attack');
    assert.ok(r.covenant.cruDelta<0);
   }
   if(r.npcAction?.follow){
    assert.equal(r.npcAction.follow.ally,'a');
    follow++;
   }
   if(actorId===foe){
    cover+=r.combat.coordination?.absorbed??0;
    const p=r.combat.covenantProtection;
    if(p?.independentWard){
     assert.equal(p.spirit,mist);
     ward+=p.absorbed;
    }
   }
  }
 }
 const party=Object.values(accounts).reduce((a,b)=>a+b,0);
 ctx.diagnostic(JSON.stringify({turns,elapsed:s.time-start,accounts,party,ward,cover,follow,foe:hp(foe),captain:hp('a')}));
 const passage={afterRevision,beats:[{throughRevision:s.revision,duration:'Across the drowned ferry road'}]};
 const protections=actors=>combatPassages(s,actors,passage).beats[0].manifestations
  .filter(x=>x.discipline==='covenant'&&x.kind==='defence');
 const wings=protections([mist]).filter(x=>x.actor===mist);
 assert.equal(wings.reduce((v,x)=>v+x.absorbed,0),ward);
 assert.ok(!protections(['a']).some(x=>wings.some(y=>y.revision===x.revision)));
 assert.equal(party,initial-hp(foe));
 assert.ok(turns.length>=3&&accounts.a>0&&accounts[spirit]>0);
 assert.ok(ward>0&&cover>0&&follow>0);
 assert.ok(!active()||turns.length===9);
 validate(s);
});

test('an independent spirit and a local NPC can negotiate, end or honour an exact ward without involving the player',()=>{
 const s=crossing(),location=s.actors[spirit].location,fact='fact-'+network;
 const targets={greetHart:{location,progress:0,social:{kind:'greet',npc:spirit,seconds:4}},
  bank:spiritWardTarget(s,mist,'form-heron',spirit,location,fact)};
 const v=accepted(s,{intent:'gm-register',inputs:{targets}},'gm').state;
 const act=(state,actorId,targetId,inputs,who='gm')=>resolveCurrent(state,{
   campaignId:state.campaignId,rulesVersion:state.rulesVersion,expectedRevision:state.revision,requestId:'ward-'+state.revision,
   actorId,targetId,intent:inputs?'interact':'attempt',...(inputs?{inputs}:{})},who);
 const use=state=>act(state,mist,'bank');
 const terms={target:'bank',days:1,fact,utterance:'Will a feather cover the first crossing?'};
 const ask={...terms,purpose:'request-service',npcDecision:true};
 const offer={...terms,purpose:'promise-service',npcDecision:true};
 assert.equal(use(v).result.reason,'spirit-ward-consent');
 for(const who of ['player','world'])assert.equal(act(v,spirit,'greetMist',ask,who).result.status,'rejected');
 assert.equal(act(v,spirit,'greetMist',{...ask,target:'feathers'}).result.status,'rejected');
 assert.equal(act(v,spirit,'greetMist',{...ask,fact:'fact-first-hart'}).result.status,'rejected');
 const no=act(v,spirit,'greetMist',{...ask,npcDecision:false});
 assert.equal(no.result.social.outcome,'declined');assert.equal(use(no.state).result.reason,'spirit-ward-consent');
 for(const talk of [act(v,spirit,'greetMist',ask),act(v,mist,'greetHart',offer)]){
  assert.equal(talk.result.social.outcome,'accepted');
  const {state:agreed}=talk,promise=talk.result.social.commitment.id;
  assert.equal(agreed.covenant[mist].cru,v.covenant[mist].cru);
  assert.equal(agreed.covenant[mist].spiritWard,undefined);
  for(const [speaker,greet,purpose] of [[mist,'greetHart','withdraw-promise'],[spirit,'greetMist','release-promise']]){
   const end=act(agreed,speaker,greet,{purpose,promise,utterance:'Call it off.'});
   assert.equal(end.result.status,'committed',end.result.reason);
   assert.equal(use(end.state).result.reason,'spirit-ward-consent');
  }
  const paid=use(agreed);assert.equal(paid.result.status,'committed',paid.result.reason);
  assert.equal(paid.state.covenant[mist].spiritWard.recipient,spirit);
  assert.equal(agreed.covenant[mist].cru-paid.state.covenant[mist].cru,56);
  assert.equal(paid.result.commitment.kind,'fulfilled');assert.equal(use(paid.state).result.status,'rejected');
  assert.deepEqual(v.actors.a.knowledge,paid.state.actors.a.knowledge);
  validate(paid.state);
 }
});
