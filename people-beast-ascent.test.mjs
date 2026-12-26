import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createStartingWorld} from './starting-world.mjs';
import {validate,beastDevelopment,resolveCurrent,ancestralDevelopment} from './engine.mjs';
import {damageHabitatCapacity} from './world-scope.mjs';
import {beastScale} from './native-durability.mjs';
import {evolvedDamage} from './biological-evolution.mjs';

function journey(id){
 let s=createStartingWorld({campaignId:'forest',region:'dravaryn',playerName:'Visitor'});
 const actor=()=>s.actors[id],view=()=>beastDevelopment(s,id);
 const request=({actorId,intent,targetId})=>({actorId,intent,targetId,campaignId:s.campaignId,
  requestId:'wild-'+s.revision,expectedRevision:s.revision,rulesVersion:s.rulesVersion});
 let failures=0;
 function act(o,principal='gm'){
  const q=request(o),before=s;
  const {state,result:r}=resolveCurrent(s,q,principal);
  assert.equal(r.status,'committed',JSON.stringify(r).slice(0,180));
  s=state;
  if(o.kind){
   assert.equal(r.beastRise.kind,o.kind);
   assert.equal(r.elapsed,o.seconds);
   if(o.kind==='prove'){
    assert.equal(actor().mana,before.actors[id].mana-o.cost);
    assert.equal(actor().living.health.stamina,before.actors[id].living.health.stamina-o.stamina);
    if(!r.success){
     failures++;assert.deepEqual(s.beastAscents?.[id],before.beastAscents?.[id]);
    }
   }else{
    assert.equal(r.roll,null);assert.equal(s.rng,before.rng);
   }
  }
  return {r,q};
 }
 function wait(delay){
  while(delay>0){
   const d=Math.min(43200,delay);
   const {r}=act({actorId:'a',intent:'wait',targetId:(d>3600?'wait-period-':'wait-')+d},'player');
   assert.ok(r.elapsed>0);delay-=r.elapsed;
  }
 }
 function next(){
  wait(actor().agency.routine.nextAt-s.time);
  return act({actorId:id,intent:'npc-turn',targetId:id},'world').r;
 }
 const option=kind=>view().options.find(o=>o.kind===kind);
 function use(kind){
  const o=option(kind);
  assert.ok(o,kind+' '+JSON.stringify(view()).slice(0,690));
  return act(o).r;
 }
 function advance(branch='shelter'){
  const band=view().band;
  assert.ok(view().line.ready);
  for(let i=0;i<60;i++){
   const b=view(),rise=b.options.find(o=>o.kind==='rise'&&(!o.branch||o.branch===branch));
   if(rise){
    if(band===1)assert.deepEqual(b.options.filter(o=>o.kind==='rise').map(o=>o.branch),['shelter','pursuit']);
    const hp=actor().living.health.hp,prior=beastScale(s,id),r=act(rise).r;
    assert.ok(beastScale(s,id)>prior);
    assert.equal(view().band,band+1);
    assert.equal(actor().living.health.hp,hp);
    assert.ok(r.beastRise.maxHpDelta>0);
    validate(s);return;
   }
   use(option('prove')?'prove':'den-rest');
  }
  assert.fail('unable to advance');
 }
 return {view,actor,option,request,act,use,next,advance,wait,get s(){return s;},get failures(){return failures;}};
}

test('Dravaryn pack earns a kingdom and restores its living range through Primordial',()=>{
 const id='wildlife-dravaryn',j=journey(id),{next,advance,view,option,act,use,wait}=j;
 const region=j.actor().wildlife.region,land=()=>j.s.biospheres[region];
 damageHabitatCapacity(j.s,region,10);
 const start=land().capacity;
 validate(j.s);
 assert.equal(beastDevelopment(j.s,'a'),undefined);
 assert.equal(option('prove'),undefined);
 for(let i=0;i<3;i++)assert.ok(next().success);
 assert.equal(view().line.form,'rimefang');
 const proof=option('prove');
 assert.equal(resolveCurrent(j.s,j.request(proof),'player').result.status,'rejected');
 const {r,q}=act(proof);
 assert.deepEqual(resolveCurrent(j.s,q,'gm').result,r);
 assert.equal(resolveCurrent(j.s,j.request(proof),'gm').result.status,'rejected');
 advance();
 assert.equal(view().line.ready,false);
 for(let i=0;i<8&&view().line.depth<2;i++)next();
 assert.equal(view().line.depth,2);
 advance();
 assert.equal(view().branch,'shelter');
 assert.equal(option('court-crown'),undefined);
 next();
 use('court-claim');advance();
 assert.equal(view().court.kingdom,false);
 use('court-tend');use('court-rally');
 assert.equal(use('court-crown').beastRise.confirmed,true);
 assert.equal(view().court.kingdom,true);
 assert.equal(view().line.ready,false);
 assert.equal(view().line.distinction,false);
 for(let i=1;i<=3;i++){
  wait(view().court.until-j.s.time-86000);
  assert.equal(view().court.kingdom,false);
  if(j.actor().living.health.stamina<20)use('den-rest');
  use('court-rally');
  assert.equal(use('court-tend').beastRise.restored,2);
  assert.equal(view().line.renewals,i);
  if(i===1)advance();
  assert.equal(view().line.distinction,i===3);
 }
 assert.equal(land().capacity,start+7);
 advance();
 assert.equal(view().stage,'Primordial');
 assert.equal(option('prove'),undefined);
 assert.ok(j.failures>0);
 const forged=structuredClone(j.s);
 forged.beastAscents[id].branch='pursuit';
 assert.throws(()=>validate(forged),/invalid beast ascent/);
 const wrong=structuredClone(j.s);
 const receipt=Object.values(wrong.history).find(h=>h.result.beastRise?.kind==='prove');
 receipt.result.beastRise.route='martial';
 assert.throws(()=>validate(wrong));
 use('court-cede');
 assert.equal(view().court,undefined);
 assert.equal(view().stage,'Primordial');
 validate(j.s);
});

test('Veyrath earns Elder without a separate morph and retains the auroral range after personifying',()=>{
 const id='dragon-veyrath',j=journey(id),{advance,view,actor}=j;
 const breath=()=>j.s.targets[j.s.creatureTerritories[id].breath];
 const personify=()=>ancestralDevelopment(j.s,id).options.find(o=>o.kind==='personify');
 assert.equal(view().line.depth,0);
 const damage=breath().combat.damage;
 assert.equal(personify(),undefined);
 advance();
 assert.equal(personify(),undefined);
 advance('pursuit');
 assert.equal(evolvedDamage(j.s,id,breath(),5),Math.floor(damage*beastScale(j.s,id)*1.2));
 const territory=j.s.creatureTerritories[id];
 j.use('court-claim');
 const {actorId,targetId,intent}=personify();
 j.act({actorId,targetId,intent});
 assert.equal(actor().living.race,'beastfolk');
 assert.equal(view().court.leader,id);
 assert.deepEqual(j.s.creatureTerritories[id],territory);
 assert.equal(view().branch,'pursuit');
 validate(j.s);
});

test('an idle guardian may continue its own paid trial but never automatically changes shape',()=>{
 const j=journey('dragon-veyrath');
 assert.equal(j.use('prove').success,true);
 const r=j.next();
 assert.equal(r.beastRise.kind,'prove');
 assert.equal(r.beastRise.route,'instinct');
 assert.equal(r.manaDelta,-3);
 assert.equal(r.staminaDelta,-2);
 assert.equal(j.view().band,0);
 assert.ok(j.option('rise'));
 validate(j.s);
});

test('the second proof can draw on each of eight attained disciplines, separately from enrolment',()=>{
 const id='dragon-veyrath',j=journey(id);
 assert.ok(j.use('prove').success);
 const plain=j.option('prove');
 assert.equal(plain.route,'instinct');
 // Isolate the offer calculation. No synthetic attainment is committed.
 const stages={martial:{mc01:{},proofs:['flesh']},arcane:{circle:1},runic:{order:1},
  soul:{proofs:['first']},transmutation:{proofs:['first']},covenant:{proofs:['first']},
  dimensional:{proofs:['first']},mysticism:{proofs:['first']}};
 const descriptions=new Set();
 for(const [path,stage] of Object.entries(stages)){
  const key=path==='soul'?'souls':path;
  const s={...j.s,[key]:{...j.s[key],[id]:{proofs:[],circle:0,order:0}}};
  assert.deepEqual(beastDevelopment(s,id).line.channels,[]);
  s[key][id]=stage;
  const b=beastDevelopment(s,id);
  assert.deepEqual(b.line.channels,[path]);
  const guided=b.options.find(o=>o.route===path);
  assert.ok(guided&&guided.kind==='prove');
  assert.equal(guided.stamina,plain.stamina-1);
  assert.equal(guided.dc,plain.dc-2);
  assert.equal(guided.cost,plain.cost);
  assert.notEqual(guided.targetId,plain.targetId);
  descriptions.add(guided.description);
 }
 assert.equal(descriptions.size,8);
 assert.deepEqual(j.view().line.channels,[]);
 validate(j.s);
});
