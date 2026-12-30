import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolve,validate,view,inspectLocalActions} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {sourceAt,advanceSources,recordDraw,endResidences} from './world-source.mjs';
import {liveArcaneSetup,ready,step,know} from './arcane-test-fixture.mjs';
import {resourceProfile} from './resource-mastery.mjs';
import {prepareAetherWork,settleAetherWork} from './aether-works.mjs';
const day=86400;
const request=(s,intent,targetId)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
 requestId:'turn-'+s.revision,actorId:'a',intent,targetId});
const author=(s,inputs,who='gm')=>resolve(s,{campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
 requestId:'author-'+s.revision,intent:'gm-register',inputs},who);
const act=(s,id)=>resolve(s,request(s,'attempt',id),'player');
const passed=o=>{assert.equal(o.result.status,'committed',JSON.stringify(o.result).slice(0,240));return o.state;};
const site={equilibrium:100,potential:130,density:85};
const yard={kind:'settlement',name:'Flower Hill',summary:'An orchard held in common.',links:[]};
const herbs={name:'Moonleaf',kind:'material',material:{grade:2,rarity:'common',purity:90,condition:90,origin:'Orchard',form:'herb',unit:'piece',properties:{medicine:80},traits:['restorative']}};
const array={name:'The bronze rain bell',kind:'tool',functionalProperties:{'aether-gathering':120,'durability-max':4,'durability-wear':2}};
const work=(kind,item,other={})=>({location:'yard',progress:0,context:{actorId:'a',description:'Tend the hill',cost:0,seconds:300,uses:1,dc:1,requiresKnowledge:[],successFacts:[],
 aetherWork:{kind,item},requirements:kind==='plant'?{supplies:{[item]:1},tools:{}}:{supplies:{},tools:{[item]:1}},...other}});
function village(){
 const s=currentFixture();s.actors.a.living=ordinaryHuman('Gardener');s.world=emptyWorld('gm');
 return passed(author(s,{entities:{yard},items:{herbs,array},stocks:{a:{}}}));
}
function opening(){
 const initial=passed(author(village(),{aetherSites:{yard:site}}));
 const s=passed(author(initial,{targets:{orchard:work('plant','herbs'),bell:work('array','array'),rain:work('array','array'),spent:work('array','array')}}));
 s.goods.stocks.a={herbs:1,array:1};validate(s);return s;
}
test('a site has separate density and potential. Only the GM can author a natural variation once',()=>{
 const s=village(),inputs={aetherSites:{yard:site}};
 assert.equal(author(s,inputs,'player').result.reason,'unauthorized');
 for(const x of [{...site,density:200},{...site,equilibrium:0},{...site,legacy:3},{...site,density:101.1}]){
  assert.equal(author(s,{aetherSites:{yard:x}}).result.status,'rejected');
 }
 const n=passed(author(s,inputs));assert.equal(s.aether,undefined);
 assert.deepEqual(view(n,'a','player').worldSource,{...site,name:'Aether',trend:'rising'});
 assert.equal(author(n,inputs).result.status,'rejected');
 assert.equal(author(n,{aetherSites:{horizon:site}}).result.status,'rejected');
 n.aether.yard.density=1;assert.throws(()=>validate(n),/Aether/);
});
test('a real planted herb feeds the site over time. An array uses current condition, takes wear and cannot be replayed',()=>{
 const s=opening(),stamp=JSON.stringify(s);
 const offers=inspectLocalActions(s,'a','player').options;
 assert.equal(offers.find(x=>x.targetId==='orchard').aetherWork.kind,'plant');
 assert.equal(JSON.stringify(s),stamp);
 const task=request(s,'attempt','orchard'),r=resolve(s,task,'player'),n=passed(r);
 assert.equal(n.goods.stocks.a.herbs,undefined);
 assert.equal(r.result.elapsed,300);
 assert.deepEqual([sourceAt(n,'yard').density,sourceAt(n,'yard').potential],[85,131]);
 assert.equal(resolve(n,task,'player').state,n);
 assert.equal(act(n,'orchard').result.status,'rejected');
 const o=act(n,'bell'),a=passed(o);
 assert.equal(o.result.aetherWork.wear.remaining,2);
 assert.deepEqual([sourceAt(a,'yard').density,sourceAt(a,'yard').potential],[93,139]);
 const b=passed(act(a,'rain'));
 assert.equal(sourceAt(b,'yard').density,97);
 assert.equal(act(b,'spent').result.status,'rejected');
 validate(JSON.parse(JSON.stringify(b)));
 assert.equal(JSON.stringify(s),stamp);
 const empty=opening();delete empty.goods.stocks.a.herbs;
 assert.equal(act(empty,'orchard').result.status,'rejected');
});
test('crafted arrays spend service life and a paid Runic working accepts either legal fuel',()=>{
 const n=opening(),t=n.targets.bell,q=request(n,'attempt','bell');
 n.goods.items.array={name:'Rain bell',kind:'tool',creationRecord:{design:'bronze',properties:{'service-life':4,'aether-gathering':90}}};
 n.goods.recipes.bronze={creation:{mechanism:{}}};
 const plan=prepareAetherWork(n,q,t,{});
 assert.equal(plan.wear,1);
 assert.equal(settleAetherWork(n,t,plan,true).wear.remaining,3);
 const weave={location:'yard',context:{aetherWork:{kind:'weave'}},runicUse:{site:'bell'}};
 n.runic={a:{}};n.runicArtifacts={bell:{owner:'a'}};n.runicSites={bell:{}};
 for(const runicUse of [{charge:9},{charge:0,cost:9}]){
  assert.equal(prepareAetherWork(n,q,weave,{runicUse}).amount,4);
 }
 assert.equal(prepareAetherWork(n,q,weave,{runicUse:{charge:0,cost:0}}).reason,'aether-unavailable');
 n.runicArtifacts.bell.owner='other';
 assert.equal(prepareAetherWork(n,q,weave,{runicUse:{charge:9}}).reason,'aether-unavailable');
});
test('invalid workings, broken apparatus and failure never create ambient power',()=>{
 const s=opening();
 for(const bad of [work('plant','array'),work('array','herbs'),work('weave','array'),work('plant','herbs',{seconds:1}),
   work('plant','herbs',{aetherWork:{kind:'plant',item:'herbs',amount:20}})]){
  assert.equal(author(s,{targets:{bad}}).result.status,'rejected');
 }
 s.targets.orchard.context.dc=20;s.actors.a.attribute=10;
 const o=act(s,'orchard'),n=passed(o);
 assert.equal(o.result.success,false);assert.equal(n.goods.stocks.a.herbs,undefined);
 assert.deepEqual(sourceAt(n,'yard'),sourceAt(s,'yard'));
});
test('a named native working needs the actual proven technique and consumes mana once',()=>{
 const s=ready();s.world.entities.yard={...yard,revision:s.revision};
 const n=passed(author(s,{aetherSites:{yard:site}}));
 const t=structuredClone(n.targets.cast);t.context.seconds=120;t.context.aetherWork={kind:'weave'};
 const m=passed(author(n,{targets:{weave:t}})),r=act(m,'weave'),a=passed(r);
 assert.equal(r.result.manaDelta,-6);assert.equal(r.result.aetherWork.kind,'weave');
 assert.equal(sourceAt(a,'yard').density,88);
 const broke=structuredClone(m);broke.actors.a.mana=0;assert.equal(act(broke,'weave').result.status,'rejected');
 const pupil=know(step(liveArcaneSetup('F'),'ignite'));pupil.world.entities.yard={...yard,revision:pupil.revision};
 const fresh=passed(author(pupil,{aetherSites:{yard:site}}));
 const attempt=passed(author(fresh,{targets:{weave:t}}));
 assert.equal(act(attempt,'weave').result.status,'rejected');
});
test('a productive lesson remembers local conditions across movement and recharge. No ambient refund on a full reserve',()=>{
 const s=know(step(liveArcaneSetup('F'),'ignite'));s.world.entities.yard={...yard,revision:s.revision};
 const n=passed(author(s,{aetherSites:{yard:{potential:160,equilibrium:100,density:150}}}));
 const id='study-flame';n.targets[id].arcane.seconds=60;
 const r=resolve(n,{...request(n,'cultivate-arcane',id),inputs:{resourceFocus:'weaving'}},'player'),m=passed(r);
 assert.equal(r.result.aetherDensity,150);
 const lesson=x=>resourceProfile(x,'a','arcane').skills.weaving;
 assert.equal(lesson(m).towardPractice,30);
 const copy=structuredClone(m);copy.aether.yard.density=30;
 assert.deepEqual(lesson(copy),lesson(m));validate(copy);
 copy.history['turn-'+n.revision].result.aetherDensity=201;
 assert.throws(()=>validate(copy),/Aether/);
 const c=passed(resolve(m,request(m,'cultivate-arcane','fill'),'player'));
 assert.equal(c.aether.yard.draw,1);
 assert.equal(resolve(c,request(c,'cultivate-arcane','fill'),'player').result.status,'rejected');
});
test('realm, wilderness and destroyed terrain condition the local source, never a remote reserve',()=>{
 const s={world:{entities:{glade:{kind:'wilderness'}}},biospheres:{v:{capacity:50}},
 worldScopes:{sky:{kind:'realm',realmProfile:{aether:'rich'}},world:{kind:'world',parent:'sky'},v:{kind:'region',parent:'world',locations:['yard','glade']}}};
 assert.equal(sourceAt(s,'yard').density,135);assert(sourceAt(s,'glade').density>135);
 assert.equal(sourceAt(s,'elsewhere').density,100);
 s.worldScopes.v.terrainIntegrity=20;assert(sourceAt(s,'yard').density<100);
 s.worldScopes.world.annihilated=true;assert.equal(sourceAt(s,'glade').potential,0);
});
const deep=(s,id)=>({quality:{density:170,potency:110,stability:90},foundation:{density:20}});
function advance(s,days,profile=deep){
 const n=structuredClone(s);n.time+=days*day;advanceSources(s,n,profile);endResidences(n);return n;
}
test('a powerful resident must stay. No travelling aura, duplicate hybrid credit or timeskip drift',()=>{
 const s=opening();s.martial={a:{}};s.arcane={a:{}};
 const seven=advance(s,7);assert.equal(seven.aether.yard.legacy,undefined);
 const eight=advance(seven,1);assert.equal(eight.aether.yard.legacy,1);
 const moved=structuredClone(seven);moved.actors.a.location='away';endResidences(moved);
 moved.actors.a.location='yard';assert.equal(advance(moved,1).aether.yard.legacy,undefined);
 const weak=()=>({quality:{density:130,potency:120,stability:100}});
 assert.equal(advance(seven,22,weak).aether.yard.legacy,undefined);
 const left=structuredClone(eight);left.actors.a.location='away';endResidences(left);
 assert.equal(advance(left,100).aether.yard.legacy,1);
 const months=advance(s,90),split=advance(advance(s,45),45);
 assert.deepEqual(months.aether,split.aether);assert.deepEqual(months.aetherResidents,split.aetherResidents);
 const ancient=advance(s,365000);
 assert.equal(ancient.aether.yard.legacy,20);
 assert.equal(sourceAt(ancient,'yard').density,120);
});
test('only completed draws strain the site, which recovers gradually. Elapsed time settles once',()=>{
 const s=opening();s.aether.yard.density=100;
 const q={intent:'cultivate-martial'},t={martial:{kind:'circulate'},location:'yard'};
 const result={success:true,cultivation:{vitalDelta:10},sustained:{sessions:80,requested:5000}};
 recordDraw(s,q,t,{...result,success:false});recordDraw(s,q,t,{...result,cultivation:{vitalDelta:0}});
 assert.equal(s.aether.yard.draw,undefined);
 recordDraw(s,q,t,result);
 const n=advance(s,1);assert.equal(sourceAt(n,'yard').density,95);
 assert.equal(sourceAt(advance(n,1),'yard').density,97);
 assert.equal(sourceAt(advance(n,3),'yard').density,100);
 const real=opening();real.time=day-60;
 const next=passed(act(real,'orchard'));
 assert.equal(sourceAt(next,'yard').density,87);
 assert.equal(next.time,day+240);
});
