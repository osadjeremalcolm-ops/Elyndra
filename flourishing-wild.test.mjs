import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolve,validate,inspectLocalActions} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {applyJustice} from './justice.mjs';
import {prepareGoods} from './goods.mjs';
import {prepareCare} from './physical-health.mjs';
import {beastTalent} from './beast-heritage.mjs';
import {beastDevelopment,beastPlan,denCareTarget} from './beast-advancement.mjs';
import {prepareSpiritEvolution} from './spirit-evolution.mjs';
import {wildResponse} from './flourishing-wild.mjs';

const world='elyndra-world';
const source=(density=150)=>({nature:{equilibrium:150,potential:200},density});
const common={name:'Common',era:'Golden Age of Cultivation',year:316,day:0,second:0,weekday:0,weekdays:['First','Second'],months:[{name:'Green',days:360,season:'Spring'}]};
const plant={name:'Fen silverreed',kind:'material'};
const stem={location:'yard',progress:0,goods:{kind:'gather',item:'reed',quantity:1,cost:2,seconds:100,dc:8,uses:20,
 harvest:{species:'silverreed',individuals:1,reserve:2},requiresKnowledge:['fact-silverreed']}};
const request=(s,intent='gather',targetId='collect')=>({requestId:'act-'+s.revision,campaignId:s.campaignId,
 expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId});
function forest(){
 const s=currentFixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Harvester');s.actors.a.attribute=50;
 const entries={yard:'wilderness',realm:'realm',[world]:'world',hills:'region',silverreed:'species',vein:'wilderness'};
 const entity=([id,kind])=>[id,{kind,name:id,links:[],summary:'The high slopes of the watershed.'}];
 const fact=id=>['fact-'+id,{entityId:id,text:'A local survey identifies '+id+'.',discovery:'narrative',kind:'fact'}];
 const scope=(id,parent)=>({kind:entries[id],fact:'fact-'+id,resistance:2,...(parent?{parent}:{})});
 const inputs={entities:Object.fromEntries(Object.entries(entries).map(entity)),facts:Object.fromEntries(Object.keys(entries).map(fact)),
  calendars:{common},worldScopes:{realm:scope('realm'),[world]:scope(world,'realm'),hills:{...scope('hills',world),locations:['yard']}},
  wildSpecies:{silverreed:{family:'plant',fact:'fact-silverreed'}},biospheres:{hills:{capacity:80,populations:{silverreed:40}}},
  items:{reed:plant},stocks:{a:{}},targets:{collect:stem}};
 const r=resolve(s,{requestId:'land',campaignId:s.campaignId,expectedRevision:0,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm');
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));
 const n=r.state;n.actors.a.knowledge.push('fact-silverreed');n.aether={yard:source()};n.flourishing={world,since:0};validate(n);return n;
}
test('current density drives the local response, never future potential, a foreign site or the date alone',()=>{
 const s=forest();
 assert.deepEqual(wildResponse(s,'yard'),{trial:2,den:5,search:15,bloom:true});
 assert.deepEqual(wildResponse(s,'abroad'),{trial:0,den:0,search:0,bloom:false});
 let last=0;
 for(let density=20;density<=200;density++){
  s.aether.yard=source(density);
  const x=wildResponse(s,'yard');
  assert.ok(x.trial>=last&&x.trial<=2&&x.den<=5&&x.search<=15);
  assert.equal(x.trial,density>=150?2:density>=115?1:0);
  assert.equal(x.bloom,density>=120);last=x.trial;
 }
 s.flourishing.except=['hills'];assert.equal(wildResponse(s,'yard').trial,0);
 delete s.flourishing;assert.equal(wildResponse(s,'yard').trial,0);
});
test('a richer reed bed sustains one extra portion every five successful collections without duplicating plants or payment',()=>{
 let s=forest();
 for(let i=1;i<=10;i++){
  const quote=x=>inspectLocalActions(x,'a','player').options.find(x=>x.targetId==='collect');
  const initial=JSON.stringify(s);
  assert.equal(quote(s).quantity,i%5===0?2:1);
  assert.equal(JSON.stringify(s),initial);
  const ordinary=structuredClone(s);delete ordinary.flourishing;
  assert.equal(quote(ordinary).quantity,1);
  const q=request(s),r=resolve(s,q,'player');
  assert.equal(r.result.success,true,JSON.stringify(r.result));
  assert.equal(r.result.manaDelta,-2);assert.equal(r.result.elapsed,100);
  assert.equal(r.result.inventory.harvest.bloom,i%5===0?1:undefined);
  assert.equal(r.state.goods.stocks.a.reed,i+Math.floor(i/5));
  assert.equal(r.state.biospheres.hills.populations.silverreed,40-i);
  assert.equal(r.state.targets.collect.goods.uses,20-i);
  assert.equal(resolve(r.state,q,'player').state,r.state);
  s=r.state;
 }
 validate(JSON.parse(JSON.stringify(s)));
});
test('the harvest remains identifiable as evidence even when a plant gives an extra portion',()=>{
 let s=forest();
 for(let i=0;i<4;i++)s=resolve(s,request(s),'player').state;
 const q=request(s),r=resolve(s,q,'player'),n=r.state;
 assert.equal(r.result.inventory.items.reed,2);
 n.justiceActions={collect:{kind:'offense',law:'grove'}};
 n.justiceLaws={grove:{location:'yard'}};
 assert.equal(applyJustice(n,q,r.result).offenseTarget,'collect');
 const changed=structuredClone(r.result);changed.inventory.items.reed=3;
 assert.equal(applyJustice(n,q,changed),undefined);
});
test('stock, depletion, reserve and knowledge still govern a flowering harvest',()=>{
 const s=forest(),a=s.actors.a,q=request(s),t=s.targets.collect;
 t.progress=4;
 const take=()=>prepareGoods(s,a,t,q);
 assert.equal(take().success.reed,2);
 s.aether.yard.density=119;assert.equal(take().success.reed,1);
 s.aether.yard.density=150;s.goods.stocks.a.reed=Number.MAX_SAFE_INTEGER-1;
 assert.equal(take().success.reed,1);
 delete s.goods.stocks.a.reed;
 s.biospheres.hills.populations.silverreed=2;
 assert.equal(take().success.reed,1);
 const last=resolve(s,q,'player');assert.equal(last.result.inventory.harvest.conservation.remaining,1);
 delete s.biospheres.hills.populations.silverreed;
 assert.equal(take().reason,'wild-population');
 a.knowledge=[];assert.equal(take().reason,'goods-knowledge');
});
test('a failed collection takes the usual cost without counting as a fifth success',()=>{
 const s=forest(),t=s.targets.collect;
 t.progress=4;s.actors.a.attribute=10;s.actors.a.proficiency=0;t.goods.dc=20;
 const q=request(s),r=resolve(s,q,'player');
 assert.equal(r.result.success,false);
 assert.equal(r.result.manaDelta,-2);assert.equal(r.state.targets.collect.goods.uses,19);
 assert.equal(r.state.targets.collect.progress,4);assert.equal(r.state.biospheres.hills.populations.silverreed,40);
 assert.deepEqual(r.state.goods.stocks.a,{});
 assert.equal(resolve(r.state,q,'player').state,r.state);
});
test('a deposit saves only search time and spends stock, finite uses and full effort',()=>{
 const s=forest();
 const mineral={name:'Frost quartz',kind:'material',material:{grade:2,rarity:'common',purity:90,condition:90,
  origin:'High slopes',form:'crystal',unit:'piece',properties:{medicine:80},traits:['restorative']}};
 s.goods.items.quartz=mineral;s.goods.stocks.vein={quartz:1};
 s.targets.extract={location:'yard',progress:0,goods:{kind:'gather',item:'quartz',quantity:1,price:0,
  cost:3,seconds:200,dc:0,uses:2,vendor:'vein'}};
 const r=resolve(s,request(s,'gather','extract'),'player');
 assert.equal(r.result.elapsed,170);assert.equal(r.result.manaDelta,-3);
 assert.equal(r.state.goods.stocks.a.quartz,1);
 assert.equal(r.state.goods.stocks.vein.quartz,undefined);
 assert.equal(r.state.targets.extract.goods.uses,1);
 assert.equal(resolve(r.state,request(r.state,'gather','extract'),'player').result.reason,'stock');
 assert.deepEqual(r.state.goods.items.quartz,mineral);
 s.world.entities.vein.kind='institution';
 assert.equal(prepareGoods(s,s.actors.a,s.targets.extract,request(s,'gather','extract')).action.seconds,200);
});
test('a local spirit must prove its own form and meet resonance, material and strain gates',()=>{
 const s=forest(),q={actorId:'a'},m={proofs:['perception'],cru:10,strain:0,law:'tide'};
 const trial={location:'yard',cru:8,strain:1,seconds:180,dc:17};
 const form={name:'Frost bank',trial,minimumHp:20,minimumGrade:1,hp:5,
  proofs:{listen:trial},material:{item:'reed',quantity:2}};
 s.spirits={a:{lineage:{forms:{bank:form},potential:{roots:['bank']}}}};
 s.covenantLaws={tide:{maxStrain:4}};
 const t={location:'yard',covenant:{actor:'a',kind:'prove-spirit-form',proof:'listen',form:'bank'}};
 const offer=()=>prepareSpiritEvolution(s,q,t,m,{modifier:1});
 const next=offer();
 assert.deepEqual([next.modifier,next.cru,next.strain],[3,8,1]);
 assert.equal(m.spiritTrials,undefined);
 s.aether.yard.density=105;assert.equal(offer().modifier,1);
 m.cru=7;assert.equal(offer().reason,'covenant-resonance');
 m.cru=10;m.strain=4;assert.equal(offer().reason,'covenant-strain');
 m.strain=0;m.proofs=[];assert.equal(offer().reason,'spirit-evolution-capability');
 m.proofs=['perception'];t.covenant.kind='evolve-spirit';delete t.covenant.proof;
 assert.equal(offer().reason,'spirit-evolution-capability');
 m.spiritTrials={bank:{listen:'proof'}};
 assert.equal(offer().reason,'spirit-evolution-material');
 s.goods.stocks.a.reed=2;s.aether.yard.density=125;
 assert.equal(offer().modifier,2);assert.equal(s.goods.stocks.a.reed,2);
 assert.equal(prepareSpiritEvolution(s,{actorId:'other'},t,m,{modifier:0}).reason,'spirit-evolution-capability');
});
test('den recovery is local, priced and capped. Copied requests cannot claim it or the ascent bonus',()=>{
 const s=forest();
 const animal={...s.actors.a,mana:20,living:{name:'Iron hare',origin:'wildlife',health:{hp:100,maxHp:100,injuries:[]}},
  wildlife:{species:'hare',region:'hills',aggressive:false,anatomy:['legs']}};
 s.actors.hare=animal;s.wildSpecies.hare={family:'hare'};s.biospheres.hills.populations.hare=1;
 s.creatureTerritories={hare:{}};
 const choose=kind=>{
  const option=beastDevelopment(s,'hare').options.find(x=>x.kind===kind);
  const q={...request(s,option.intent,option.targetId),actorId:'hare'};
  return {q,t:beastPlan(s,q).target};
 };
 const den=choose('den-rest');
 const rest=t=>prepareCare(s,animal,denCareTarget(s,den.q,t),den.q,'world');
 assert.equal(rest(den.t).manaGain,30);
 assert.equal(rest(den.t).action.seconds,1800);
 assert.equal(rest(structuredClone(den.t)).manaGain,25);
 animal.mana=98;assert.equal(rest(den.t).manaGain,2);
 const proof=choose('prove');
 assert.equal(beastTalent(s,'hare',proof.t),2);
 assert.equal(beastTalent(s,'hare',structuredClone(proof.t)),0);
 assert.equal(beastTalent(s,'hare',{location:'yard',biologicalTrial:{actor:'hare'}}),2);
 assert.equal(beastTalent(s,'hare',{location:'yard',combat:{kind:'strike'}}),0);
 assert.equal(s.beastAscents,undefined);
 s.aether.yard.density=100;assert.equal(beastTalent(s,'hare',proof.t),0);
});
