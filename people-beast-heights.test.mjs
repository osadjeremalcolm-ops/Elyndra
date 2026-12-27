import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolveCurrent,validate,beastDevelopment} from './engine.mjs';
import {beastStages} from './beast-ranks.mjs';
import {beastScale,intrinsicDurability} from './native-durability.mjs';
import {evolutionView} from './biological-evolution.mjs';

const id='leviathan-nhalor';
const request=(s,q)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
 requestId:'abyss-'+s.revision,...q});
const start=createStartingWorld({campaignId:'abyss',region:'dravaryn',playerName:'Watcher'});
function history(band,branch='shelter'){
 const fact='fact-old-tide';
 return resolveCurrent(start,request(start,{intent:'gm-register',inputs:{
  facts:{[fact]:{kind:'fact',discovery:'narrative',entityId:'person-'+id,
   text:'Through the abyssal wars Nhalor learnt to bend tides around the coral reefs and draw a distant storm into the trench.'}},
  beastHistory:{[id]:{band,branch,form:'worldtide-leviathan',fact}}}}),'gm');
}

test('a solitary beast can earn every height, paying once per attempt with no free recovery or forced rise',()=>{
 const initial=history(2);
 assert.equal(initial.result.status,'committed');
 let s=initial.state,rests=0;
 const view=()=>beastDevelopment(s,id);
 const read=()=>s.actors[id].living.health;
 assert.equal(view().stage,'Elder');
 const trialIds=[];
 for(let band=3;band<=8;band++){
  const needed=[2,3,4,2,3,4][band-3];
  const body=read(),scale=beastScale(s,id),guard=intrinsicDurability(s,id).kinetic;
  assert.equal(view().next,beastStages[band]);
  assert.equal(view().line.attunements.length,needed);
  assert.equal(view().line.ready,false);
  const successes=new Set();
  for(let attempt=0;attempt<80&&view().band<band;attempt++){
   const v=view(),find=kind=>v.options.find(o=>o.kind===kind);
   assert.equal(v.line.ready,successes.size===needed);
   if(!v.line.ready)assert.ok(!find('prove')&&!find('rise'));
   const offer=find('attune')??find('prove')??find('rise')??find('den-rest');
   assert.ok(offer,'affordable advance or deliberate recovery');
   const {targetId,intent,actorId,kind,route,stamina,cost,seconds}=offer;
   const q=request(s,{targetId,intent,actorId}),old=s;
   const {state,result:r}=resolveCurrent(s,q,'gm');
   assert.equal(r.status,'committed',JSON.stringify(r).slice(0,240));
   assert.equal(r.elapsed,seconds);
   assert.equal(state.time-s.time,seconds);
   if(kind==='den-rest')rests++;
   else{
    assert.equal(state.actors[id].mana,s.actors[id].mana-cost);
    assert.equal(state.actors[id].living.health.stamina,read().stamina-stamina);
    if(kind==='attune'){
     if(r.success){
      assert.ok(!successes.has(route));successes.add(route);
      trialIds.push(q.requestId);
      assert.ok(!beastDevelopment(state,id).options.some(o=>o.route===route));
     }
     if(successes.size===1){
      assert.deepEqual(resolveCurrent(state,q,'gm').result,r);
      assert.equal(resolveCurrent(state,request(state,{actorId,targetId,intent}),'gm').result.status,'rejected');
     }
    }
    if(!r.success)assert.deepEqual(state.beastAscents,s.beastAscents);
    if(kind==='rise'){
     assert.equal(r.roll,null);assert.equal(state.actors[id].living.health.hp,read().hp);
     assert.equal(state.beastAscents[id].attuned,undefined);
    }else assert.equal(state.beastAscents[id].band,old.beastAscents[id].band);
   }
   s=state;
  }
  assert.equal(view().band,band);
  assert.equal(view().stage,['Sovereign','Mythic','Primordial','Worldheart','Starborne','Empyrean'][band-3]);
  assert.ok(read().maxHp>body.maxHp&&read().maxStamina>body.maxStamina);
  assert.ok(beastScale(s,id)>scale&&intrinsicDurability(s,id).kinetic>guard);
  assert.equal(evolutionView(s,id).beastPower.ability.damage,[442368,2752512,3703582,4172365,4400125,4548155][band-3]);
  assert.equal(view().court,undefined);
  assert.equal(s.actors[id].living.race,undefined);
  validate(JSON.parse(JSON.stringify(s)));
 }
 assert.ok(rests>0);
 assert.equal(view().next,undefined);
 assert.ok(!view().options.some(o=>['attune','prove','rise'].includes(o.kind)));
 assert.equal(trialIds.length,18);
 for(const edit of [
  n=>delete n.history[trialIds[0]],
  n=>n.history[trialIds[12]].result.beastRise.route='eclipse-false',
  n=>n.history[trialIds[16]].result.staminaDelta++,
  n=>n.beastAscents[id].band=9]){
  const n=structuredClone(s);edit(n);assert.throws(()=>validate(n));
 }
});

test('branch-specific attunements require a recovered living body and fresh personal choices',()=>{
 const {state:s}=history(5),{state:p}=history(5,'pursuit');
 const read=x=>beastDevelopment(x,id),resonance=x=>read(x).options.find(o=>o.route==='resonance');
 assert.notEqual(resonance(s).description,resonance(p).description);
 const {targetId,intent,actorId}=resonance(s);
 assert.equal(resolveCurrent(s,request(s,{actorId,targetId,intent}),'player').result.status,'rejected');
 for(const edit of [n=>n.actors[id].living.health.hp=read(s).line.minimumHp-1,n=>n.actors[id].mana=0,
  n=>n.actors[id].living.health.stamina=0,n=>n.actors[id].living.health.injuries.push({blocks:['exertion']})]){
  const t=structuredClone(s);edit(t);assert.equal(resonance(t),undefined);
 }
 assert.equal(history(9).result.status,'rejected');
 const apex=history(8);
 assert.equal(apex.result.status,'committed');
 assert.equal(read(apex.state).stage,'Empyrean');
 validate(apex.state);
});
