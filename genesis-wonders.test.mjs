import {teach,understand} from './lineage-test-fixture.mjs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {validate,nativeProgressionOptions,resolve} from './engine.mjs';
import {historicalGenesis,prepareTransmutation,applyTransmutation,validateTransmutationTarget} from './transmutation.mjs';
import {validGenesisWonder,genesisWonderCandidates,settleGenesisWonder,interceptGenesis} from './genesis-wonders.mjs';
import {awakeningEvidence} from './lineage-awakening.mjs';
import {lineageWonder} from './lineage-wonders.mjs';
import {inheritedScale,inheritedRelease,trainInherited} from './inherited-might.mjs';

const base=createStartingWorld({campaignId:'proof-born',region:'asteria',playerName:'Ash',creation:{origin:'commoner',discipline:'transmutation'}});
const trait=(id,r,expression='dormant')=>({id,lineage:r.lineage,nativeLaw:r.nativeLaw,origin:'inherited',expression});
const upper=Object.entries(base.inheritanceCatalog).filter(([,x])=>x.nativeLaw!=='godhood-v1'&&['heavenly','divine','supreme'].includes(x.grade));

test('All eight production laws expose different mandatory conditions and powers. Paid output grows before and after evolution',()=>{
 const names=new Set(),conditions=new Set(),counts={};
 for(const [id,r] of upper){
  const key=r.nativeLaw.split('-')[0],owner=key==='soul'?'souls':key,c=trait(id,r);
  const m={law:'foundation-'+key,proofs:[],study:{},training:{},open:[],patterns:{},spells:{},circle:0,order:0,anchors:[],assessed:true};
  if(['arcane','runic'].includes(key))delete m.proofs;
  const actor={location:'yard',living:{development:{constitutions:[c]},health:{hp:20,maxHp:20,injuries:[]}}};
  const s={...base,[owner]:{x:m},actors:{x:actor}};
  const w=lineageWonder(s,'x',key,c),e=awakeningEvidence(s,'x',c);
  assert.ok(w?.name&&w.condition&&w.ability&&w.scale,id);
  assert.ok(e.conditions.some(t=>t.label===w.condition&&t.met===w.met),id);
  names.add(w.name);conditions.add(w.condition);counts[key]=(counts[key]??0)+1;
  const plan={gain:100},t={combat:{scaling:'native'},runicUse:{site:'mine'},mysticismUse:{mode:'manifestation'}};
  s.runicArtifacts={mine:{creator:'x'},donor:{creator:'y'}};
  const release=(plans={})=>inheritedRelease(s,'x',key,100n,t,plans);
  trainInherited(s,'x',key,plan,500,'gain');
  assert.ok(plan.gain>100);assert.equal(release(),0n);
  c.expression='expressed';
  const early=release(),initial=inheritedScale(s,'x',key,c);
  assert.ok(early>0n);assert.ok(initial.practicePercent>plan.gain-100);
  if(m.proofs)m.proofs=['one','two','three'];else m.circle=m.order=3;
  const advanced=release();
  assert.ok(advanced>early,id);
  assert.ok(inheritedScale(s,'x',key,c).practicePercent>initial.practicePercent);
  m.evolutions={[id]:['one']};
  assert.ok(release()>advanced);
  trainInherited(s,'x',key,plan,plan.gain+1,'gain');
  assert.equal(plan.gain,101+({heavenly:10,divine:18,supreme:25})[r.grade]);
  if(key==='runic')assert.equal(release({runicUse:{costs:[{site:'mine'},{site:'donor'}]}}),0n);
  if(key==='mysticism')assert.equal(release({mysticism:{source:'y'}}),0n);
 }
 assert.deepEqual(counts,{martial:17,soul:17,arcane:7,runic:9,dimensional:24,transmutation:22,covenant:31,mysticism:18});
 assert.equal(names.size,145);assert.equal(conditions.size,145);
});

test('Each living pattern accepts earned evidence and only spends a contact on its own channel or successful work',()=>{
 let n=0;
 for(const [id,r] of upper){
  if(r.nativeLaw!=='transmutation-v1')continue;
  const c=trait(id,r),m={law:'foundation-transmutation',open:[],proofs:[],study:{},gcu:24,metabolic:18,strain:0,assessed:true};
  const who=structuredClone(base.actors.a),s={...base,transmutation:{a:m},actors:{a:who}};
  who.living.development.constitutions=[c];
  Object.assign(who.living.health,{hp:40,maxHp:100,stamina:70,maxStamina:100});
  assert.equal(awakeningEvidence(s,'a',c).ready,false,id);
  Object.assign(m,historicalGenesis(s,'a',{stage:5,organ:'heart'}));
  const l=s.transmutationLaws[m.law];
  m.open=Object.keys(l.positions).filter(k=>l.positions[k].minimum<=5);
  const w=lineageWonder(s,'a','transmutation',c);
  assert.ok(awakeningEvidence(s,'a',c).ready,id);
  assert.equal(genesisWonderCandidates(s,'a').length,0);
  c.expression='expressed';
  const [{target}]=genesisWonderCandidates(s,'a'),q={actorId:'a',intent:'cultivate-transmutation'};
  validateTransmutationTarget(s,target);
  const p=prepareTransmutation(s,q,target);
  assert.ok(p.gcu>0&&p.metabolic>0,id);
  const failed=structuredClone(m);
  applyTransmutation({...s,transmutation:{a:failed}},q,p,false);
  assert.equal(failed.wonder,undefined);assert.equal(failed.gcu,m.gcu-p.gcu);
  const receipt=applyTransmutation(s,q,p,true);
  assert.equal(receipt.wonder.name,w.name);assert.ok(validGenesisWonder(s,'a',m));
  assert.ok(prepareTransmutation(s,q,target).reason);
  const {trigger,uses}=w.scale,hit=damageKind=>interceptGenesis(s,'a',{onSuccess:{damage:40,damageKind}},true);
  assert.equal(hit('backlash').report,undefined);
  assert.equal(m.wonder.remaining,uses);
  if(['study','nourish','open-position','restore-organ','generate-charge','regulate'].includes(trigger)){
   const effect=settleGenesisWonder(s,'a',m,{kind:trigger});
   assert.ok(Object.keys(effect.delta).length,id);
  }else{
   if(trigger==='echo'){
    assert.equal(hit('kinetic').report.learned,'kinetic');
    assert.equal(hit('magical').report,undefined);
   }
   const result=hit(['wounded','heavy','lethal','echo'].includes(trigger)?'kinetic':trigger);
   assert.ok(result.report?.absorbed>0,id);
   assert.equal(result.plan.onSuccess.damage,40-result.report.absorbed);
  }
  assert.equal(m.wonder.remaining,uses-1,id);
  m.wonder.remaining=uses+1;assert.equal(validGenesisWonder(s,'a',m),false);
  m.wonder.remaining=1;s.time=m.wonder.until;
  assert.equal(hit('kinetic').report,undefined);
  assert.equal(settleGenesisWonder(s,'a',m,{kind:trigger}),undefined);n++;
 }
 assert.equal(n,22);
});

test('An authored rite cannot bypass the personal condition. A paid activation survives reload and replay',()=>{
 const s=structuredClone(base),id='genesis-integration-heavenly',c=trait(id,s.inheritanceCatalog[id]);
 const who=s.actors.a,m=s.transmutation.a,dev=who.living.development;
 dev.constitutions=[c];dev.ancestry.lineages=[c.lineage];s.inheritanceDraws.a[0].trait=id;
 Object.assign(m,historicalGenesis(s,'a',{stage:4,gcu:24,metabolic:20,strain:0}));
 s.targets.initiate={location:who.location,progress:0,transmutation:{kind:'awaken-genesis-trait',subject:id,law:m.law,dc:1,seconds:5}};
 const q=(state,targetId)=>({requestId:'act-'+state.revision,campaignId:state.campaignId,expectedRevision:state.revision,rulesVersion:state.rulesVersion,actorId:'a',targetId,intent:'cultivate-transmutation'});
 validate(s);
 assert.equal(resolve(s,q(s,'initiate'),who.controller).result.status,'rejected');
 for(const axis of ['respiratory','circulatory'])for(const slot of ['axis','channel-1','channel-2','channel-3','channel-4'])m.open.push(axis+'-'+slot);
 const informed=teach(s,id);
 assert.equal(resolve(s,q(s,'initiate'),who.controller).result.status,'rejected');
 const r=resolve(informed,q(informed,'initiate'),who.controller);
 assert.equal(r.result.success,true);
 const trained=understand(r.state,id);
 const opt=nativeProgressionOptions(trained,'a',who.controller).find(o=>o.kind==='invoke-transmutation-wonder');
 assert.equal(opt.label,'A Choir of Lungs');
 const request=q(trained,opt.targetId),paid=resolve(trained,request,who.controller);
 assert.equal(paid.result.success,true);assert.equal(paid.result.transmutation.gcuDelta,-5);
 assert.equal(paid.state.time-r.state.time,opt.seconds);
 const saved=JSON.parse(JSON.stringify(paid.state));validate(saved);
 const replay=resolve(saved,request,who.controller);
 assert.equal(replay.state.time,saved.time);
 assert.deepEqual(replay.state.transmutation.a,paid.state.transmutation.a);
});
