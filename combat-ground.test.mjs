import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,inspectNpcCombatPreparation,resolveCurrent,validate} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {decodeCurrent} from './cloud-adapter.mjs';

function crossing(aggressive=false,channel='kinetic'){
 const s=currentFixture('crossing');
 s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Hunter');s.actors.a.attribute=90;
 s.actors.b={...structuredClone(s.actors.a),controller:'world',attribute:18,living:ordinaryHuman('Keeper'),
  agency:{combatTactics:true,personality:{ambition:aggressive?84:20,diligence:95,caution:aggressive?22:92,sociability:20,compassion:55},
   relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:3600,nextAt:3600}}};
 for(const a of Object.values(s.actors))Object.assign(a.living.health,{stamina:100,maxStamina:100});
 const offer=(id,actorId,description,combat,seconds=3)=>{
  s.targets[id]={location:'yard',progress:0,context:{actorId,description,dc:1,cost:2,seconds,uses:1,requiresKnowledge:[],successFacts:[]},combat};
 };
 for(const id of ['first','second','third'])
  offer(id,'a','A shot across the ford',{kind:'strike',damageKind:channel,opponent:'b',damage:aggressive?4:14});
 offer('wall','b','Slip behind the mill wall',{kind:'position',mode:'sheltered',requires:['movement']});
 offer('ford','b','Cross below the weir',{kind:'position',mode:'flanking',opponent:'a',requires:['movement']});
 validate(s);return s;
}
function act(s,targetId){
 const npc=targetId==='b',actorId=npc?'b':'a';
 const q={campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
  requestId:'ford-'+s.revision,actorId,targetId,intent:npc?'npc-turn':'attempt'};
 const principal=npc?'world':'player',out=resolveCurrent(s,q,principal);
 assert.equal(out.result.status,'committed',out.result.reason);
 assert.deepEqual(resolveCurrent(out.state,q,principal).result,out.result);
 validate(out.state);return out;
}
const brief=s=>inspectNpcCombatPreparation(s,'b','gm');
const pressed=s=>act(act(s,'first').state,'second').state;

test('shelter must be known and paid for, protects at contact, then expires on the world clock',()=>{
 const s=pressed(crossing()),snapshot=JSON.stringify(s);
 const choice=brief(s).tactics.preferred;
 assert.equal(choice.method,'Slip behind the mill wall');
 assert.equal(JSON.stringify(s),snapshot);
 const saved=act(s,'b'),t=decodeCurrent(JSON.stringify(saved.state),s.campaignId);
 assert.equal(saved.result.combat.mode,'sheltered');
 assert.equal(saved.result.elapsed,choice.seconds);
 assert.ok(saved.result.staminaDelta<0);assert.equal(t.actors.b.living.health.stamina-s.actors.b.living.health.stamina,saved.result.staminaDelta);
 assert.equal(brief(t).tactics,undefined);
 const shot=act(t,'third').result.combat;
 assert.equal(shot.coordination?.adjustment,2);
 const late=structuredClone(t);late.time=t.actors.b.combatPosition.until;
 assert.equal(act(late,'third').result.combat.coordination,undefined);
});
test('spiritual attacks, hidden ground and spent shelter cannot prompt an ordinary cover response',()=>{
 const s=pressed(crossing(false,'spiritual'));
 assert.notEqual(brief(s).tactics.preferred.method,'Slip behind the mill wall');
 const absent=pressed(crossing());absent.targets.wall.secret=true;
 assert.notEqual(brief(absent).tactics.preferred.method,'Slip behind the mill wall');
 const spent=act(pressed(crossing()),'b').state;
 assert.equal(spent.targets.wall.context.uses,0);
 spent.time=spent.actors.b.combatPosition.until;
 assert.notEqual(brief(act(spent,'third').state).tactics?.preferred.method,'Slip behind the mill wall');
});
test('a missed response can lead to a flank and one newly considered, paid strike at that same opponent',()=>{
 const s=act(crossing(true),'first').state;
 const initial=act(s,'b');
 assert.equal(initial.result.combat.kind,'strike');
 assert.equal(initial.result.combat.hit,false);
 const t=act(initial.state,'second').state;
 assert.equal(brief(t).tactics.preferred.method,'Cross below the weir');
 const move=act(t,'b');
 assert.equal(move.result.combat.mode,'flanking');
 const u=move.state,plan=brief(u).tactics.preferred;
 assert.equal(plan.kind,'strike');assert.equal(plan.opponent,'a');
 const shot=act(u,'b');
 assert.equal(shot.result.combat.coordination.adjustment,-2);
 assert.equal(brief(shot.state).tactics,undefined);
 const late=structuredClone(u);late.time=u.actors.b.combatPosition.until;
 assert.equal(brief(late).tactics,undefined);
});
