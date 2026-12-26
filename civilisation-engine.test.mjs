import test from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolveCurrent,validate} from './engine.mjs';
import {inspectGmContextState} from './bridge.mjs';
import {compactScene} from './gm-turn.mjs';
import {gameplayActionWindows} from './system-windows.mjs';

test('Civic actions use authenticated paid attempts and persist once. A private atlas changes no knowledge.',()=>{
 let s=createStartingWorld({campaignId:'town-register',playerName:'Kia',region:'valedorn'});
 const before=structuredClone(s),view=id=>inspectGmContextState(s,'gm',id,{peoples:{}}).peoples.people[0].civilisation;
 const v=view('a');
 assert.ok(v.atlas.local.present.total>0);
 assert.deepEqual(before,s);
 const find=(id,k)=>view(id).options.find(x=>x.kind===k);
 const request=o=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
  requestId:'entry-'+s.revision,actorId:o.actorId,targetId:o.targetId,intent:'attempt'});
 function act(id,k){
  const o=find(id,k);
  assert.ok(o,k);
  const q=request(o),principal=id==='a'?'player':'gm';
  const old=s,w=resolveCurrent(old,q,principal),r=w.result;
  assert.equal(r.status,'committed',r.reason);
  assert.equal(w.state.time-old.time,o.seconds);
  assert.equal(r.roll,null);assert.equal(r.civic.kind,k);
  assert.equal(r.staminaDelta??0,o.stamina?-o.stamina:0);
  assert.match(JSON.stringify(gameplayActionWindows(r).windows),/Civic life|Local history/);
  validate(w.state);s=w.state;
  assert.deepEqual(resolveCurrent(s,q,principal).result,r);
  assert.equal(resolveCurrent(s,request(o),principal).result.status,'rejected');
  return r;
 }
 const first=find('a','hearth-read'),stale=find('a','memory-study');
 assert.ok(first&&stale);
 assert.equal(resolveCurrent(s,request(first),'gm').result.status,'rejected');
 assert.equal(resolveCurrent(s,{...request(first),inputs:{cost:0}},'player').result.status,'rejected');
 act('a','hearth-read');
 assert.equal(resolveCurrent(s,request(stale),'player').result.status,'rejected');
 const guest=Object.keys(s.actors).find(id=>id!=='a'&&s.actors[id].agency&&s.actors[id].location===s.actors.a.location&&find(id,'hearth-read'));
 assert.ok(guest);act(guest,'hearth-read');act(guest,'hearth-sign');act(guest,'hearth-host');
 const cue=compactScene(s,'a',{scene:'dialogue'}).civicLife.invitations[0];
 assert.equal(cue.targetId,find('a','hearth-visit').targetId);
 act('a','hearth-visit');act('a','hearth-sign');
 act('a','memory-study');
 const clone=JSON.parse(JSON.stringify(s));validate(clone);
 assert.deepEqual(clone.civilHomes,s.civilHomes);
 assert.deepEqual(s.civilianSettlements,before.civilianSettlements);
 clone.civilHomes.homes.a.site='a-different-home';
 assert.throws(()=>validate(clone));
});
