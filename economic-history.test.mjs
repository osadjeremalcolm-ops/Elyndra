import test from 'node:test';
import assert from 'node:assert/strict';
import {ordinaryHuman} from './living-actor.mjs';
import {currentFixture,validate,resolveCurrent,decodeCurrent,worldView} from './engine.mjs';
import {emptyWorld,gmContext} from './world-registry.mjs';
import {turnBrief} from './turn-brief.mjs';
import {financialView} from './economic-mobility.mjs';

function command(s,inputs){
 return {campaignId:s.campaignId,rulesVersion:s.rulesVersion,requestId:'credit-'+s.revision,
  expectedRevision:s.revision,intent:'gm-register',inputs};
}
function apply(s,inputs){
 const q=command(s,inputs),old=JSON.stringify(s);
 const {state:n,result:r}=resolveCurrent(s,q,'gm');
 assert.equal(r.status,'committed',r.reason);assert.equal(s.time,n.time);
 assert.equal(resolveCurrent(n,q,'gm').state,n);
 assert.ok(JSON.stringify(s)===old);
 validate(n);
 return decodeCurrent(JSON.stringify(n),n.campaignId);
}
function refuse(s,inputs,who='gm'){
 const raw=JSON.stringify(s),q=command(s,inputs),out=resolveCurrent(s,q,who);
 assert.equal(out.result.status,'rejected');assert.equal(out.state,s);assert.equal(JSON.stringify(s),raw);
}
const config={economicExpansion:{version:1},enterpriseExpansion:{version:1},enterpriseGovernance:{version:1},
 enterpriseNetworks:{version:1},economicMobility:{version:1}};
function dock(){
 const s=currentFixture();s.actors.a.living=ordinaryHuman('Mara');s.world=emptyWorld('gm');
 s.economy={currencyUnit:'copper',balances:{a:9},professions:{}};
 s.goods={items:{},stocks:{a:{}},recipes:{}};
 return apply(s,{...config,entities:{yard:{name:'Dock',kind:'place',summary:'Ferry Dock',links:[]}},
  facts:{'fact-dock':{kind:'fact',discovery:'narrative',text:'A cooper works by the river.',entityId:'yard'}}});
}
const people=(...ids)=>({location:'yard',context:['fact-dock'],members:ids.map((id,i)=>({
 id,name:'Cooper '+i,age:30,story:'The cooper has made casks for twenty seasons.'}))});
const read=(s,...ids)=>gmContext(s,'gm','a',{wealth:{ids}}).wealth;
const basis='A private settlement on the river leases';
test('liquid balance supports twelve comparisons and personal mobility without a false wage',()=>{
 let s=dock();const levels=read(s).scale;
 assert.equal(levels.length,12);
 const ids=levels.map((_,i)=>'maker-'+i);
 const profiles=Object.fromEntries(ids.map((id,i)=>[id,{basis,capital:levels[i].copper}]));
 s=apply(s,{characters:people(...ids.slice(0,6)),economicHistory:{version:1}});
 s=apply(s,{characters:people(...ids.slice(6)),economicHistory:{profiles}});
 const views=read(s,...ids).accounts;
 assert.deepEqual(views.map(x=>x.liquidBand),levels.map(x=>x.name));
 assert.equal(views.at(-1).denominations,'1000 platinum');
 for(const v of views){
  assert.equal(financialView(s,v.id).change,'0');
  assert.equal(financialView(s,v.id).earned,'0');
 }
 const cash=s.economy.balances;
 cash['maker-11']-=1_000_000_000;cash['maker-0']+=1_000_000_000;
 assert.deepEqual(read(s,'maker-0','maker-11').accounts.map(x=>x.liquidBand),['Transcendent','Destitute']);
 assert.equal(cash.a,9);
});
test('historical wealth stays private and separate from income',()=>{
 let s=apply(dock(),{characters:people('maker')});
 const record={basis,capital:2_500_000,assets:'Ferry permits',access:'Private leases',obligations:'Seasonal renewal'};
 const grant={economicHistory:{version:1,profiles:{maker:record}}};
 refuse(s,grant,'player');
 const old=structuredClone(s.actors);
 s=apply(s,grant);
 assert.deepEqual(s.actors,old);
 refuse(s,grant);refuse(s,{economicHistory:{profiles:{maker:record}}});
 for(const profiles of [{a:record},{missing:record},{maker:{basis:'',capital:1}}])refuse(s,{economicHistory:{profiles}});
 assert.throws(()=>gmContext(s,'player','a',{wealth:{ids:['maker']}}));
 assert.ok(!JSON.stringify(worldView(s,'player','a')).includes(basis));
 const q=turnBrief(s,'a',{wealth:{ids:['maker']},nativeQuote:{system:'martial'}});
 assert.equal(q.privateGM.wealth.accounts[0].history.basis,basis);
 assert.equal(q.privateGM.nativeQuote.status,'estimate');
 assert.ok(!JSON.stringify(q.grounding).includes(basis));
 assert.equal(gmContext(s,'gm','a',{development:{actorId:'maker'}}).development.wealth.accounts[0].cash,record.capital);
 assert.equal(gmContext(s,'gm','a',{development:{newCharacter:true}}).development.wealth.newKind,'person');
 for(const newKind of ['business','organisation'])assert.ok(gmContext(s,'gm','a',{wealth:{newKind}}).wealth.consider);
});
test('one development grounds the story, the individual fortune and the independent clan treasury separately',()=>{
 let s=apply(dock(),{economicHistory:{version:1}});
 s=apply(s,{report:{id:'coopers',location:'yard',source:'The ferryman',subject:{kind:'person',id:'runner',name:'Fleet Foot'},
  witnesses:['a'],text:'A runner at the far landing bought half the cargo.'}});
 const createClan={id:'reed',name:'Reed clan',seat:'yard',history:'They retained the old ferry rights.',
  chief:{id:'tash',gender:'woman',age:67,name:'Tash Reed',story:'Tash commands the night cutters.'}};
 const character={id:'orin',name:'Orin Reed',age:32,location:'yard',parents:['tash'],context:['fact-dock'],
  story:'Orin ran deliveries for years before selling a cask workshop.'};
 const profiles={reed:{basis,capital:3_200_000_000},orin:{basis:'Sale of workshop',capital:2_300_000}};
 const d={subject:'runner',sources:['fact-report-coopers'],account:'The ferryman recognised Orin.',character,createClan};
 refuse(s,{developSubject:{...d,economicHistory:{profiles:{a:profiles.orin}}}});
 s=apply(s,{developSubject:{...d,economicHistory:{profiles}}});
 const [person,clan,chief]=read(s,'orin','reed','tash').accounts;
 assert.equal(person.cash,2_300_000);assert.equal(clan.cash,3_200_000_000);assert.equal(chief.cash,0);
 assert.equal(clan.kind,'organisation');assert.equal(s.economy.balances.a,9);
 refuse(s,{developSubject:{...d,economicHistory:{profiles}}});
});
test('bad corrections and unsupported attributions are atomic including after reload',()=>{
 const s=apply(dock(),{characters:people('host','traveller'),economicHistory:{version:1}});
 for(const capital of [-1,0.5,Number.MAX_SAFE_INTEGER+1])refuse(s,{economicHistory:{profiles:{host:{basis,capital}}}});
 refuse(s,{economicHistory:{profiles:{host:{capital:4}}}});
 refuse(s,{economicHistory:{profiles:{host:{basis,capital:12},traveller:{basis,capital:-4}}}});
 const n=apply(s,{economicHistory:{profiles:{host:{basis,capital:12}}}});
 n.economy.fortunes.profiles.host.since=n.time+1;
 assert.throws(()=>validate(n));
});
