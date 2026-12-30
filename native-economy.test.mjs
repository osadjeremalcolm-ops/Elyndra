import test from 'node:test';
import assert from 'node:assert/strict';
import {resolve,validate} from './engine.mjs';
import {liveArcaneSetup,ready} from './arcane-test-fixture.mjs';
import {resourceSkills} from './resource-mastery.mjs';
import {nativeQuote} from './native-economy.mjs';

const offer=(s,input={})=>nativeQuote(s,{actorId:'a',system:'arcane',...input});
function act(s,intent,targetId,inputs){
 const req={requestId:'sale-'+s.revision,expectedRevision:s.revision,campaignId:s.campaignId,rulesVersion:s.rulesVersion,
  intent,...(targetId?{targetId,actorId:'a'}:{}),...(inputs?{inputs}:{})};
 const out=resolve(s,req,targetId?'player':'gm');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result).slice(0,200));
 return out.state;
}
function shop(){
 const s=ready(liveArcaneSetup('F'));s.economy={balances:{a:60},currencyUnit:'copper',professions:{}};
 const buy={location:'yard',progress:0,goods:{kind:'buy',item:'ore',quantity:1,price:20,uses:3,
  cost:0,dc:0,seconds:30,vendor:'smith',market:{stockTarget:2,minPercent:50,maxPercent:200}}};
 const job=structuredClone(s.targets.cast);
 job.context.reward={payer:'smith',coins:15};
 job.opportunity={intent:'attempt',motive:'duty',priority:85,knowledge:'fact-mechanism',opensAt:s.time,closesAt:s.time+600,uses:1};
 const n=act(s,'gm-register',null,{entities:{smith:{kind:'shop',name:'Red Hill',links:[],summary:'A small workshop.'}},
  accounts:['smith'],items:{ore:{kind:'material',name:'Star iron'}},stocks:{smith:{ore:1},a:{}},targets:{buy,job}});
 return n;
}

test('the current field influences the price of protected practice and the cost of a working in all eight disciplines',()=>{
 const systems=Object.keys(resourceSkills);
 assert.equal(systems.length,8);
 const market=density=>({actors:{a:{location:'yard'}},economy:{currencyUnit:'copper',balances:{a:0}},
  aether:{yard:{nature:{equilibrium:100,potential:200},density}}});
 const rich=market(180),thin=market(45);
 for(const system of systems){
  const site={system,kind:'site',hours:6};
  assert.ok(offer(rich,site).total>offer(thin,site).total);
  const rate=offer(thin,{system,grade:'Exceptional'});
  assert.ok(rate.total>offer(rich,{system,grade:'Exceptional'}).total);
  assert.equal(rate.shortfall,rate.total);
  assert.equal(rate.status,'estimate');
  assert.equal(offer(rich,{system,grade:'Supreme'}).total>1_000_000_000,true);
 }
 assert.throws(()=>offer(thin,{system:'godhood'}));
 assert.throws(()=>offer(thin,{hours:0}));
 assert.throws(()=>offer(thin,{grade:'unknown'}));
 assert.throws(()=>offer(thin,{kind:'supply'}));
});

test('a priced lot uses live stock and the actual exchange. A disclosed price is neither a reservation nor unlimited supply',()=>{
 const s=shop(),before=JSON.stringify(s),input={kind:'supply',targetId:'buy'};
 const lot=offer(s,input),job=offer(s,{providerId:'a',inputs:['buy'],hours:2});
 assert.equal(lot.total,30);assert.equal(job.total,lot.total+job.hourly*2);
 assert.equal(job.practice,'Spell weaving');
 assert.equal(offer(s,{providerId:'a',system:'soul'}).reason,'practitioner');
 assert.throws(()=>offer(s,{inputs:['buy','buy']}));
 assert.equal(JSON.stringify(s),before);
 const n=act(s,lot.action.intent,lot.action.targetId);validate(n);
 assert.equal(n.economy.balances.a,60-lot.total);
 assert.equal(n.goods.stocks.a.ore,1);assert.equal(offer(n,input).reason,'stock');
 assert.equal(offer(n,{inputs:['buy']}).reason,'stock');
 assert.equal(offer(s,{kind:'commission',targetId:'buy'}).total,undefined);
 s.economy.balances.a=3;assert.equal(offer(s,input).reason,'funds');assert.equal(offer(s,input).total,30);
 s.targets.buy.secret={};assert.equal(offer(s,input).total,undefined);
 delete s.targets.buy.secret;s.targets.buy.goods.requiresKnowledge=['unknown'];
 assert.equal(offer(s,input).total,undefined);
});

test('a named native opportunity pays its agreed reward once through the normal owner, without repricing or free mana',()=>{
 const s=shop(),input={targetId:'job'};
 assert.equal(offer(s,input).reason,'funds');
 const n=act(s,'buy','buy'),q=offer(n,input);
 assert.equal(q.reward,15);assert.equal(offer(n,{...input,system:'martial'}).status,'unavailable');
 const late=structuredClone(n);late.targets.job.opportunity.closesAt=late.time+1;
 assert.equal(offer(late,input).status,'unavailable');
 const out=act(n,q.action.intent,q.action.targetId);validate(out);
 assert.equal(out.economy.balances.a,n.economy.balances.a+15);
 assert.equal(out.economy.balances.smith,n.economy.balances.smith-15);
 assert.ok(out.actors.a.mana<n.actors.a.mana);
 assert.equal(offer(out,input).status,'unavailable');
});
