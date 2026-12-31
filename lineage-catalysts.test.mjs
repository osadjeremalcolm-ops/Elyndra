import test from 'node:test';
import assert from 'node:assert/strict';
import {classifyCatalyst} from './lineage-catalysts.mjs';
import {createStartingWorld} from './starting-world.mjs';
import {liveArcaneSetup,ready,act,step,gm} from './arcane-test-fixture.mjs';
import {validate} from './engine.mjs';

const base=createStartingWorld({campaignId:'signals',region:'asteria',playerName:'Ash',creation:{origin:'commoner',discipline:'arcane'}});
const struck=(kind,damage=18,opponent='x')=>({
 actorId:'source',intent:'attempt',target:{combat:{kind:'strike',damageKind:kind}},success:true,
 result:{status:'committed',combat:{kind:'strike',hit:true,damage,opponent}}
});
const classify=(s,n,c,event)=>classifyCatalyst(s,n,'x',c,event);
// The projection has no authority to settle a check. Exercise it at the
// catalogue boundary independently of whether each bearer is ready to roll.
function bearer(id){
 const {nativeLaw,lineage}=base.inheritanceCatalog[id],key=nativeLaw.slice(0,-3),law='foundation-'+key;
 const c={id,nativeLaw,lineage,origin:'inherited',expression:'dormant'};
 const make=(rank,hp=100)=>{
  const m={law,open:[],training:{},study:{},spells:{},patterns:{},anchors:[]};
  if(key==='arcane')m.circle=rank;
  else if(key==='runic')m.order=rank;
  else m.proofs={martial:['flesh','tendon'],soul:['awaken','perceive'],dimensional:['awaken','orient'],
   transmutation:['perception','attunement'],covenant:['perception','communion'],mysticism:['Communion','Consecration']}[key].slice(0,rank);
  const x={living:{health:{hp,maxHp:100,injuries:[]},development:{constitutions:[c]}}};
  return {...base,actors:{x},[key==='soul'?'souls':key]:{x:m}};
 };
 return {key,law,c,make};
}
test('All 457 personal entries classify new native attainment and significant matching contact, without granting either',()=>{
 const kinds={martial:'prove',arcane:'advance-circle',runic:'advance-order',soul:'perceive',dimensional:'orient',transmutation:'attune',covenant:'receive-communion',mysticism:'consecrate'};
 const names={martial:'cultivation',arcane:'arcaneCultivation',runic:'runicCultivation',soul:'soulCultivation'};
 const systems=new Set();let count=0;
 for(const [id,entry] of Object.entries(base.inheritanceCatalog)){
  if(entry.nativeLaw==='godhood-v1')continue;
  const {key,law,c,make}=bearer(id),kind=kinds[key],s=make(1),n=make(2);
  const action={actorId:'x',intent:'cultivate-'+key,target:{[key]:{law,kind}},success:true,
   result:{status:'committed',[names[key]??key]:{kind,success:true}}};
  const channel=['martial','transmutation'].includes(key)?'kinetic':['soul','covenant','mysticism'].includes(key)?'spiritual':'magical';
  const earned=classify(s,n,c,action),stimulus=classify(s,make(1,82),c,struck(channel));
  assert.equal(earned?.route,'natural',id);assert.equal(stimulus?.route,'stimulated',id);
  assert.ok(!JSON.stringify([earned,stimulus]).includes(id));
  assert.equal(classify(s,n,c,{...action,success:false}),undefined);
  assert.equal(classify(s,n,c,{...action,actorId:'another'}),undefined);
  assert.equal(c.expression,'dormant');systems.add(key);count++;
 }
 assert.equal(count,457);assert.equal(systems.size,8);
});

test('Only a genuine advance triggers in a registered circuit, even with existing affinity mastery',()=>{
 const id='arcane-heritage-affinity-rare';
 let s=ready(liveArcaneSetup('SS',{trait:id,focus:'affinity'}));
 for(const k of ['channel-1','node-1','junction-1','affinity-1','formation-1'])s=step(s,k);
 assert.equal(s.lineageAwareness?.a?.[id],undefined);
 const c=s.actors.a.living.development.constitutions[0],r=act(s,'circle-1');
 assert.equal(r.result.status,'committed');assert.equal(r.state.arcane.a.circle,1);
 const action={actorId:'a',intent:'cultivate-arcane',target:s.targets['circle-1'],result:r.result,success:r.result.success};
 assert.equal(classifyCatalyst(s,r.state,'a',c,action).route,'natural');
 assert.equal(classifyCatalyst(r.state,r.state,'a',c,action),undefined);
 assert.equal(r.state.lineageAwareness.a[id].last.route,'natural');
 assert.equal(c.expression,'dormant');validate(r.state);
});

test('Committed hazards use the actual outcome, damage channel and loss, without reading narrative cues',()=>{
 const id='arcane-heritage-affinity-rare';
 const initial=ready(liveArcaneSetup('SS',{trait:id,focus:'affinity'}));
 const target=(damageKind,damage)=>({location:'yard',progress:0,context:{actorId:'a',description:'A magical shock threatens to break the barrier.',dc:1,cost:0,seconds:10,uses:1,requiresKnowledge:[],successFacts:[]},physical:{onSuccess:{damageKind,damage}}});
 const s=gm(initial,{targets:{chip:target('magical',1),fall:target('kinetic',24),storm:target('magical',24)}}).state;
 for(const key of ['fall','chip','storm']){
  const r=act(s,key,'attempt');assert.equal(r.result.status,'committed');assert.ok(r.result.health.hpDelta<0);
  assert.equal(r.state.lineageAwareness?.a?.[id]?.last.route,key==='storm'?'stimulated':undefined);
  validate(r.state);
 }
 assert.equal(s.lineageAwareness?.a,undefined);
});

test('Area contact belongs to the struck target and only the component that got through',()=>{
 const {make,c}=bearer('arcane-heritage-affinity-rare'),s=make(1),n=make(1,82),a=struck('magical');
 const hit=a.result.combat;
 a.result.combat={kind:'area',impacts:[{...hit,opponent:'other'}, {...hit,hit:false}]};
 assert.equal(classify(s,n,c,a),undefined);
 a.result.combat.impacts[1]=hit;
 assert.equal(classify(s,n,c,a).route,'stimulated');
 assert.equal(classify(s,s,c,a),undefined);
 hit.impact={beforeFinalProtection:{kinetic:18,native:0}};
 assert.equal(classify(s,n,c,a),undefined);
 assert.equal(classify(s,n,c,{...a,result:{...a.result,status:'rejected'}}),undefined);
});

test('A distant effect requires actual exposure, a matching location and individual harm',()=>{
 const {make,c}=bearer('arcane-heritage-affinity-rare'),s=make(1),n=make(1,82);
 s.actors.x.location='yard';s.worldScopes={coast:{kind:'region',locations:['yard']}};
 const field={contacts:[{region:'coast',damage:100,damageKind:'magical'}],inhabitants:[{region:'coast',exposed:2}]};
 const action={actorId:'source',target:{},success:true,result:{status:'committed',arcaneCultivation:{terrainEffect:field}}};
 assert.equal(classify(s,n,c,action),undefined);
 action.scopeRecipients=new Set(['x']);
 assert.equal(classify(s,n,c,action).route,'stimulated');
 assert.equal(classify(s,s,c,action),undefined);
 field.contacts[0].region='elsewhere';
 assert.equal(classify(s,n,c,action),undefined);
});

test('Reciprocity and a major healing each require an actual change for the named recipient',()=>{
 for(const key of ['covenant','mysticism']){
  const id=Object.keys(base.inheritanceCatalog).find(id=>base.inheritanceCatalog[id].nativeLaw===key+'-v1');
  const {make,c}=bearer(id),s=make(1,60),n=make(1,60);
  const result={status:'committed'},action={actorId:'source',target:{},success:true,result};
  if(key==='covenant'){
   s.covenant.x.cru=0;n.covenant.x.cru=12;
   s.covenantPacts={p:{state:{status:'active'}}};n.covenantPacts={p:{state:{status:'fulfilled'}}};
   result.covenant={recipient:'x',transferred:12,pact:'p',status:'fulfilled'};
  }else{
   n.actors.x.living.health.hp=85;
   result.mysticism={kind:'perform-miracle',patient:'x',hpRestored:25};
  }
  assert.equal(classify(s,n,c,action).route,'stimulated');
  assert.equal(classify(n,n,c,action),undefined);
 }
});
