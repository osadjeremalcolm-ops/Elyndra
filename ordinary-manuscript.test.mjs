import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolve,validate,view,inspectLocalActions} from './engine.mjs';
import {itemMass,validEquipmentTarget} from './crafted-equipment.mjs';
import {consumableProfile,validateFieldItem} from './field-items.mjs';
import {functionalProperties} from './item-functions.mjs';
const action=(s,intent,targetId)=>resolve(s,{requestId:'manual-'+s.revision+'-'+intent,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId:'a',intent,targetId},'player');
function fixture(){
 const s=createStartingWorld({campaignId:'ordinary-manual',playerName:'Mira',region:'valedorn'}),location=s.actors.a.location;
 for(const [key,text] of [['fact-manual-content','Distribute weight through the stance rather than the knee.'],['fact-manual-basis','This handbook assumes knowledge of the basic stance.']])s.world.facts[key]={entityId:location,kind:'fact',text,discovery:'narrative',revision:s.revision};
 s.goods.items['practice-handbook']={name:'Elementary conditioning handbook',kind:'book',manuscript:{facts:['fact-manual-content'],requiresKnowledge:['fact-manual-basis'],seconds:120,language:{profession:'linguistics',mastery:{'old-imperial-script':20}}}};
 s.goods.stocks['market-valedorn']['practice-handbook']=2;s.targets['buy-practice-handbook']={location,progress:0,goods:{kind:'buy',item:'practice-handbook',quantity:1,vendor:'market-valedorn',price:2,cost:0,seconds:30,dc:0,uses:2}};validate(s);return s;
}
test('ordinary purchased handbook teaches authored facts without consuming the book or granting attainment',()=>{
 const s=fixture();assert.equal(action(s,'read','read-practice-handbook').result.reason,'manuscript-unavailable');
 const bought=action(s,'buy','buy-practice-handbook');assert.equal(bought.result.status,'committed',JSON.stringify(bought.result));const n=bought.state;assert.equal(n.goods.stocks.a['practice-handbook'],1);assert.equal(n.economy.balances.a,s.economy.balances.a-2);assert.equal(action(n,'read','read-practice-handbook').result.reason,'manuscript-comprehension');
 n.actors.a.knowledge.push('fact-manual-basis');assert.equal(action(n,'read','read-practice-handbook').result.reason,'manuscript-comprehension');(n.actors.a.career??={}).linguistics={cp:6,skills:['old-imperial-script'],qualifications:[],reputation:0,mastery:{'old-imperial-script':20}};validate(n);assert.ok(view(n,'a','player').portableItems.some(x=>x.target==='read-practice-handbook'&&x.intent==='read'));
 const q={requestId:'actual-manual-read',campaignId:n.campaignId,expectedRevision:n.revision,rulesVersion:n.rulesVersion,actorId:'a',intent:'read',targetId:'read-practice-handbook'},r=resolve(n,q,'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.elapsed,120);assert.deepEqual(r.result.inventory.learned,['fact-manual-content']);assert.equal(r.state.goods.stocks.a['practice-handbook'],1);assert.ok(r.state.actors.a.knowledge.includes('fact-manual-content'));assert.deepEqual(r.state.martial,n.martial);assert.deepEqual(r.state.actors.a.career,n.actors.a.career);assert.deepEqual(resolve(r.state,q,'player').result,r.result);assert.equal(action(r.state,'read','read-practice-handbook').result.reason,'already-read');validate(r.state);
});
test('the GM can find an independent reader’s eligible books without exposing other inventory actions or passages',()=>{
 const s=fixture(),actorId='valedorn-heir',gm=s.world.gm,a=s.actors[actorId];
 const item='practice-handbook',targetId='read-'+item,stock=s.goods.stocks[actorId];
 const carried=n=>inspectLocalActions(n,actorId,gm).options.filter(x=>x.kind==='portable-item');
 stock[item]=1;
 s.goods.items.broth={name:'Travel broth',kind:'food',functionalProperties:{'food-stamina':5,'consume-seconds':30}};
 stock.broth=1;
 assert.throws(()=>inspectLocalActions(s,actorId,'player'),/unauthorized/);
 assert.throws(()=>inspectLocalActions(s,actorId,'world'),/unauthorized/);
 assert.deepEqual(carried(s),[]);
 a.knowledge.push('fact-manual-basis');
 assert.deepEqual(carried(s),[]);
 (a.career??={}).linguistics={cp:6,skills:['old-imperial-script'],qualifications:[],reputation:0,mastery:{'old-imperial-script':20}};
 const before=JSON.stringify(s);
 assert.deepEqual(carried(s),[{targetId,intent:'read',name:s.goods.items[item].name,kind:'portable-item',item,seconds:120,mana:0}]);
 assert.equal(JSON.stringify(s),before);
 const q={requestId:'npc-handbook',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,actorId,targetId,intent:'read'};
 const out=resolve(s,q,gm);
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));
 assert.deepEqual(out.result.inventory.learned,['fact-manual-content']);
 assert.ok(!out.state.actors.a.knowledge.includes('fact-manual-content'));
 assert.deepEqual(carried(out.state),[]);
 assert.deepEqual(resolve(out.state,q,gm).result,out.result);
 // The portable target already exists when a second reader receives
 // this volume elsewhere. Its first use cannot grant them the text.
 const other='aurevane-head',n=out.state,reader=n.actors[other];
 assert.notEqual(reader.location,n.targets[targetId].location);
 reader.knowledge.push('fact-manual-basis');
 (reader.career??={}).linguistics=structuredClone(a.career.linguistics);
 const available=()=>inspectLocalActions(n,other,gm).options.filter(x=>x.targetId===targetId);
 assert.deepEqual(available(),[]);
 delete n.goods.stocks[actorId][item];n.goods.stocks[other][item]=1;
 assert.equal(available().length,1);
 assert.ok(!reader.knowledge.includes('fact-manual-content'));
});
test('legacy handbook and generated frontier provisions use existing action owners without rewriting definitions',()=>{
 const s=fixture(),id='oxbell-conditioning-book',fact='fact-ren-beginning-body-intro',food='natural-test-food',grain='natural-test-grain',location=s.actors.a.location;
 delete s.goods.items['practice-handbook'].manuscript;
 s.goods.items[id]={name:'The Beginning Body — elementary conditioning handbook',kind:'book'};s.goods.stocks.a[id]=1;
 s.goods.items[food]={name:'Luminous fern provisions',kind:'food'};s.goods.stocks.a[food]=2;
 s.goods.items[grain]={name:'Lantern Grove grain',kind:'food'};s.goods.stocks.a[grain]=1;
 s.world.facts[fact]={entityId:location,kind:'fact',text:'Elementary conditioning exercises.',discovery:'narrative',revision:s.revision};
 const original=structuredClone(s.goods.items);validate(s);
 const r=action(s,'read','read-'+id);assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.deepEqual(r.result.inventory.learned,[fact]);assert.equal(r.state.goods.stocks.a[id],1);assert.deepEqual(r.state.goods.items,original);assert.deepEqual(r.state.martial,s.martial);assert.equal(action(r.state,'read','read-'+id).result.reason,'already-read');
 const n=r.state;n.actors.a.living.health.stamina=n.actors.a.living.health.maxStamina-5;
 assert.equal(itemMass(n.goods.items[food],food),1);assert.equal(itemMass(n.goods.items[grain],grain),1);assert.equal(functionalProperties(n.goods.items[grain],grain)['food-stamina'],undefined);
 const e=action(n,'eat','eat-'+food);assert.equal(e.result.status,'committed',JSON.stringify(e.result));assert.equal(e.result.health.staminaDelta,5);assert.equal(e.state.goods.stocks.a[food],1);assert.deepEqual(e.state.goods.items,original);validate(e.state);
 const explicit={...n.goods.items[food],functionalProperties:{'mass-kg':2,'food-stamina':9,'consume-seconds':60}};assert.deepEqual(functionalProperties(explicit,food),explicit.functionalProperties);
});
test('ordinary manuscript cannot invent content or declare unrelated item types readable',()=>{
 const s=fixture(),bad=structuredClone(s);bad.goods.items['practice-handbook'].manuscript.facts=['unknown-fact'];assert.throws(()=>validate(bad),/invalid ordinary manuscript/);const wrong=structuredClone(s);wrong.goods.items['practice-handbook'].kind='tool';assert.throws(()=>validate(wrong),/invalid ordinary manuscript/);
});

test('explicit ordinary properties supersede legacy capabilities and tool-free portable repair validates',()=>{
 const s=fixture(),food='windholm-spiced-beef-broth',weights='oxbell-wristweights';
 s.goods.items[food]={name:'Spiced beef broth (bowl)',kind:'food'};s.goods.items[weights]={name:'Pair of cloth wrist weights (1 kg each)',kind:'tool'};
 assert.equal(consumableProfile(s,food).stamina,4);assert.equal(itemMass(s.goods.items[weights],weights),2);
 assert.ok(validEquipmentTarget(s,{kind:'equip',item:weights,cost:0,seconds:5,dc:0,uses:1}));
 s.goods.items[food].functionalProperties={'mass-kg':2};s.goods.items[weights].functionalProperties={'mass-kg':3};
 assert.equal(consumableProfile(s,food),null);assert.equal(itemMass(s.goods.items[weights],weights),3);
 assert.equal(validEquipmentTarget(s,{kind:'equip',item:weights,cost:0,seconds:5,dc:0,uses:1}),false);
 s.goods.items.bag={name:'Field bag',kind:'tool',functionalProperties:{'durability-max':4,'durability-wear':1}};
 const target={location:s.actors.a.location,progress:0,portableItem:true,goods:{kind:'repair',item:'bag',cost:0,seconds:30,dc:5,uses:1,repair:{profession:'smithing',skill:'forging',minimumMastery:10,challenge:10,material:'forge-backing',quantity:1,restore:1}}};
 assert.doesNotThrow(()=>validateFieldItem(s,target));
 target.goods.repair.tool='missing-tool';assert.throws(()=>validateFieldItem(s,target),/invalid portable equipment action/);
});
