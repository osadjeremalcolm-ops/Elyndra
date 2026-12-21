import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolve,resolveScheduledNpcTurn,nextNpcTurn,validate} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {emptyWorld} from './world-registry.mjs';
import {combatPassages} from './combat-timing.mjs';

function scene(){
 const s=currentFixture('field-aid');s.world=emptyWorld('gm');
 s.actors.a.living=ordinaryHuman('Raider');s.actors.a.attribute=80;
 for(const id of ['watch','medic'])s.actors[id]={controller:'world',location:'yard',attribute:14,proficiency:2,mana:50,
  living:ordinaryHuman(id),knowledge:[],agency:{personality:{ambition:30,diligence:80,caution:25,compassion:90,sociability:60},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open'}};
 s.goods={items:{salve:{name:'Field salve',kind:'medicine'}},recipes:{},stocks:{watch:{salve:1},medic:{salve:1}}};
 s.targets.blow={location:'yard',progress:0,context:{actorId:'a',description:'Strike the watchman',dc:1,cost:1,seconds:5,uses:1,requiresKnowledge:[],successFacts:[]},combat:{kind:'strike',opponent:'watch',damage:35,damageKind:'kinetic',injury:{site:'arm',description:'Fracture',blocks:['grip']}}};
 s.targets.exit={location:'yard',progress:0,travel:{to:'road',cost:1,seconds:3}};
 s.targets.dress={location:'yard',progress:0,healthCare:{kind:'treat',patient:'watch',hp:20,cost:2,seconds:5,uses:2,consentWindow:13,consentSeconds:2,knowledge:'salve-method',medicine:{item:'salve',amount:1}}};
 return s;
}
const focus={focusActor:'watch',encounterOnly:true};
const next=s=>resolveScheduledNpcTurn(s,'world',focus);
function commit(out){
 assert.equal(out?.result.status,'committed',JSON.stringify(out?.result));validate(out.state);return out.state;
}
function act(s,targetId='blow',intent='attempt',actorId='a'){
 return resolve(s,{requestId:'step-'+s.revision,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,intent,targetId},s.actors[actorId].controller);
}
const leave=s=>commit(act(s,'exit','move'));

test('a recent arm wound motivates self-treatment after danger passes, using the exact dose once',()=>{
 const s=scene(),w=s.actors.watch;
 w.knowledge.push('salve-method');w.agency.routine={interval:1,nextAt:0};
 const c=s.targets.dress.healthCare;delete c.consentWindow;delete c.consentSeconds;
 c.hp=0;c.injuryId='wound-1-blow';
 const wounded=commit(act(s));assert.equal(wounded.actors.watch.living.health.injuries.length,1);
 assert.equal(next(wounded),null);
 const safe=leave(wounded),before=structuredClone(safe);
 assert.equal(nextNpcTurn(safe,'world',{...focus,focusActor:'medic'}),null);
 const q=nextNpcTurn(safe,'world',focus),out=next(safe),after=commit(out);
 assert.deepEqual(safe,before);assert.equal(out.result.health.treatedInjury,c.injuryId);
 assert.deepEqual(after.actors.watch.living.health.injuries,[]);assert.equal(after.actors.watch.living.health.hp,65);
 assert.equal(after.time,safe.time+5);assert.equal(after.actors.watch.mana,48);
 assert.deepEqual(after.goods.stocks.watch,{});assert.deepEqual(after.goods.stocks.medic,{salve:1});
 assert.deepEqual(resolve(after,q,'world'),out);
});

test('a companion who saw the strike can offer a known remedy, respect refusal and finish only after acceptance',()=>{
 const s=scene(),m=s.actors.medic;
 m.knowledge.push('salve-method');m.agency.routine={interval:1,nextAt:0};
 m.agency.relationships.watch={trust:60,affection:30,loyalty:10,respect:0,fear:0,resentment:0,compatibility:0,dependence:0};
 s.targets.talk={location:'yard',progress:0,social:{kind:'greet',npc:'medic',seconds:2}};
 s.actors.watch.agency.goals.push({id:'join',intent:'interact',targetId:'talk',motive:'social',priority:80,repeat:false,done:false,inputs:{purpose:'invite-party',utterance:'Would you walk with me?'}});
 const group=commit(act(s,'watch','npc-turn','watch'));
 assert.equal(group.history['step-0'].result.social.party.kind,'accepted');
 const hit=commit(act(group));assert.equal(next(hit)?.result.combat?.mode,'cover');
 const safe=leave(hit),decline=structuredClone(safe);decline.actors.watch.agency.carePolicy='never';
 const refused=commit(next(decline));
 assert.equal(refused.actors.watch.agency.memory.at(-1).outcome,'declined');
 assert.deepEqual(refused.goods.stocks.medic,{salve:1});
 const later=commit(act(refused,'wait-1','wait'));assert.equal(next(later),null);
 const accepted=commit(next(safe));assert.equal(accepted.actors.watch.agency.consents.length,1);
 assert.deepEqual(accepted.goods.stocks.medic,{salve:1});assert.equal(accepted.actors.watch.living.health.hp,65);
 const due=commit(act(accepted,'wait-1','wait')),treated=commit(next(due));
 const beat=combatPassages(treated,['watch','medic'],{afterRevision:safe.revision,beats:[{throughRevision:treated.revision,duration:'At the roadside'}]}).beats[0];
 assert.deepEqual(beat.turningPoints.map(x=>x.event),['care-accepted','treated']);
 assert.equal(beat.turningPoints.at(-1).hpDelta,20);
 assert.equal(treated.actors.watch.living.health.hp,85);assert.equal(treated.actors.watch.agency.consents.length,0);
 assert.deepEqual(treated.goods.stocks.medic,{});assert.equal(treated.actors.watch.living.health.injuries.length,1);
 const unwitnessed=structuredClone(s);unwitnessed.actors.watch.agency.goals=[];
 assert.equal(next(leave(commit(act(unwitnessed)))),null);
});

test('an incapacitated ally can receive only previously accepted care whose grant covers completion',()=>{
 const s=scene(),m=s.actors.medic;
 s.actors.watch.living.health.hp=30;m.knowledge.push('salve-method');m.agency.routine={interval:1,nextAt:0};
 s.economy={balances:{watch:0,medic:0},professions:{medicine:{skills:['diagnosis'],qualifications:['healer'],levels:[{cp:0,title:'Student'}]}}};
 m.career={medicine:{cp:0,skills:['diagnosis'],qualifications:['healer'],reputation:0}};
 s.targets.dress.healthCare.credential={profession:'medicine',qualification:'healer'};
 assert.equal(next(s),null);
 const requested=commit(act(s,'medic','npc-turn','medic'));
 const hit=commit(act(requested));assert.equal(next(hit),null);
 const safe=leave(hit);assert.equal(safe.actors.watch.living.health.hp,0);
 const late=commit(act(safe,'wait-1','wait'));assert.equal(next(late),null);
 assert.equal(next(leave(commit(act(s)))),null);
 const invalid=structuredClone(safe);invalid.actors.watch.agency.carePolicy='never';assert.equal(next(invalid),null);
 const empty=structuredClone(safe);empty.goods.stocks.medic={};assert.equal(next(empty),null);
 const after=commit(next(safe));
 assert.equal(after.time,safe.actors.watch.agency.consents[0].expiresAt);
 assert.equal(after.actors.watch.living.health.hp,20);assert.equal(after.actors.watch.agency.consents.length,0);
 assert.equal(after.targets.dress.healthCare.uses,1);assert.deepEqual(after.goods.stocks.medic,{});
});
