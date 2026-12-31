import test from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {inheritanceView} from './inheritance.mjs';
import {inheritedScale} from './inherited-might.mjs';
import {architectureView} from './martial-architecture.mjs';
import {identityView as martialIdentity,maskInheritanceHealth} from './martial-identity.mjs';
import {soulArchitectureView} from './soul-architecture.mjs';
import {soulExpressionView} from './soul-expressions.mjs';
import {retainOrigin} from './soul-origin.mjs';
import {identityView as arcane,prepareIdentity as prepareArcaneIdentity} from './arcane-identity.mjs';
import {identityView as runic} from './runic-identity.mjs';
import {dimensionalIdentityView as dimensional} from './dimensional-identity.mjs';
import {genesisIdentityView as transmutation} from './transmutation-identity.mjs';
import {covenantIdentityView as covenant} from './covenant-identity.mjs';
import {mysticIdentityView as mysticism} from './mysticism-identity.mjs';
import {wonderActions as spatialActions,canConcentrate,routePressure,spatialResponse,shelterView} from './spatial-wonders.mjs';
import {wonderActions as studyActions} from './learned-wonders.mjs';
import {sacredWonderCandidates} from './sacred-wonders.mjs';
import {genesisWonderCandidates} from './genesis-wonders.mjs';

const base=createStartingWorld({campaignId:'private-inheritance',region:'asteria',playerName:'Ash',creation:{origin:'commoner',discipline:'arcane'}});
const views={martial:(...args)=>({...martialIdentity(...args),...architectureView(...args)}),
 soul:(...args)=>({...soulArchitectureView(...args),...soulExpressionView(...args)}),
 arcane,runic,dimensional,transmutation,covenant,mysticism};
const offers={martial:spatialActions,dimensional:spatialActions,soul:studyActions,arcane:studyActions,runic:studyActions,
 covenant:sacredWonderCandidates,mysticism:sacredWonderCandidates,transmutation:genesisWonderCandidates};
function bearer(id){
 const {nativeLaw,lineage}=base.inheritanceCatalog[id],key=nativeLaw.slice(0,-3);
 const c={id,nativeLaw,lineage,expression:'expressed',origin:'inherited'};
 const m={law:'foundation-'+key,proofs:['proof'],open:[],training:{},study:{},circle:1,order:1};
 const x={location:'yard',knowledge:[],living:{health:{hp:20,maxHp:20,injuries:[]},development:{constitutions:[c]}}};
 const s={...base,[key==='soul'?'souls':key]:{x:m},actors:{x},lineageAwareness:{}};
 const l=s[key+'Laws'][m.law];
 return {key,m,s,read:()=>views[key](s,'x',l,m),options:()=>offers[key](s,'x'),scale:()=>inheritedScale(s,'x',key,c)};
}
test('The complete catalogue keeps expression, recognition and deliberate use separate on every native view',()=>{
 const available=new Set();
 let count=0;
 for(const [id,{nativeLaw}] of Object.entries(base.inheritanceCatalog)){
  if(nativeLaw==='godhood-v1')continue;
  const {key,s,read,options,scale}=bearer(id),legacy=read(),prior=options(),power=scale();
  const mark={route:'natural',revision:1};
  s.lineageAwareness.x={[id]:mark};
  const hidden=read();
  assert.equal(JSON.stringify(hidden).includes(id),false,id);
  assert.deepEqual(inheritanceView(s,'x'),{},id);
  assert.deepEqual(options(),[],id);
  assert.deepEqual(scale(),power,id);
  mark.identified=true;
  assert.equal(inheritanceView(s,'x').inheritances[0].id,id);
  assert.deepEqual(options(),[],id);
  assert.deepEqual(read(),hidden,id);
  mark.controlled=true;
  assert.deepEqual(options(),prior,id);
  assert.deepEqual(read(),legacy,id);
  assert.deepEqual(scale(),power,id);
  if(prior.length)available.add(key);
  ++count;
 }
 assert.equal(count,457);
 assert.deepEqual(available,new Set(Object.keys(views)));
});

test('An unidentified passive defence protects without disclosing a name. Guessing its invocation cannot concentrate it.',()=>{
 const id='heritage-bone-heavenly',{s,options}=bearer(id),p=options()[0].target.martial;
 const contact=()=>routePressure(s,'x',{damageKind:'kinetic'},60);
 const first=contact();
 assert.ok(first.name&&first.absorbed>0);
 const mark={route:'natural',revision:1};
 s.lineageAwareness.x={[id]:mark};
 const hit=contact();
 assert.equal(hit.name,undefined);
 assert.equal(hit.absorbed,first.absorbed);
 assert.equal(canConcentrate(s,'x','martial',p),false);
 const health={injuryPreventedBy:id,supremeReactions:[{constitution:id,vitalDelta:4}],supremeProtection:[{constitution:id,absorbed:2}]};
 maskInheritanceHealth(s,'x',health);
 assert.deepEqual(health,{supremeReactions:[{vitalDelta:4}],supremeProtection:[{absorbed:2}]});
 mark.identified=true;
 assert.equal(contact().name,first.name);
 assert.equal(canConcentrate(s,'x','martial',p),false);
 mark.controlled=true;
 assert.equal(canConcentrate(s,'x','martial',p),true);
});

test('A spontaneous spatial shelter keeps its owner and remaining contacts without revealing its source',()=>{
 const id='dimensional-boundary-heavenly',{s,m}=bearer(id);
 s.lineageAwareness.x={[id]:{route:'natural',revision:1}};
 const {wonder}=spatialResponse(s,'x',{kind:'raise-boundary',sru:1});
 assert.equal(m.shelter.id,id);
 assert.equal(wonder.name,undefined);
 assert.equal(wonder.shelter.id,undefined);
 assert.deepEqual(wonder.shelter,shelterView(s,'x',m.shelter));
 assert.equal(wonder.shelter.remaining,m.shelter.remaining);
 const hit=routePressure(s,'x',{damageKind:'kinetic'},60);
 assert.ok(hit.absorbed>0);
 assert.equal(hit.name,undefined);
});

test('Deliberate mana absorption needs control even when the action targets a stock instead of its bearer',()=>{
 const id='world-devouring-mana-core',{s,m}=bearer(id);
 s.actors.x.mana=0;
 const prepare=()=>prepareArcaneIdentity(s,'x',s.arcaneLaws[m.law],m,{kind:'absorb-mana',stock:10},100);
 const earlier=prepare();
 assert.equal(earlier.gain,10);
 const mark={route:'natural',revision:1,identified:true};
 s.lineageAwareness.x={[id]:mark};
 assert.equal(prepare().reason,'arcane-capability');
 mark.controlled=true;
 assert.deepEqual(prepare(),earlier);
});

test('An involuntary soul anchor charges its native cost and keeps its source private',()=>{
 const id='beyond-cycle',{s,m}=bearer(id),t=s.soulLaws[m.law].traits[id];
 s.lineageAwareness.x={[id]:{route:'natural',revision:1}};
 Object.assign(m,{coherence:80,integrity:80,consciousness:80,su:100,proofs:Array(t.minimum).fill('proof')});
 s.actors.x.living.health.hp=0;
 const result=retainOrigin(s,'x',{revision:2});
 assert.deepEqual(result,{location:'yard',suDelta:-t.gift.amount});
 assert.equal(m.su,100-t.gift.amount);
 assert.equal(m.origins[id].deathRevision,2);
});
