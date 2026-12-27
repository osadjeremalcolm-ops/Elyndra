import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate,inspectLocalActions} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {provinceAt,publicBorderRoad} from './political-geography.mjs';
import {regionAt} from './world-scope.mjs';

const command=(s,intent,inputs)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
 requestId:'charter-'+s.revision,intent,inputs});
function act(s,intent,inputs){
 const q=command(s,intent,inputs),r=resolveCurrent(s,q,'gm');
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));
 const n=JSON.parse(JSON.stringify(r.state));validate(n);
 assert.equal(resolveCurrent(n,q,'gm').state,n);assert.equal(n.time,s.time);
 return {n,w:r.result.world};
}
const register=(s,inputs)=>act(s,'gm-register',inputs).n;
function world(){
 const s=currentFixture();s.actors.a.living=ordinaryHuman('Governor');
 const place=(kind,name,local)=>({kind,name,summary:name,links:local?[{kind:'entity',id:local}]:[],revision:0});
 s.world={gm:'gm',entities:{yard:place('city','Haven'),crown:place('kingdom','Crown','yard'),guild:place('guild','Guild','yard'),
  market:place('market','Market','yard'),district:place('settlement','West Ward','yard')},facts:{}};
 s.organisations=Object.fromEntries(['crown','guild'].map(k=>[k,{entryRole:'clerk',roles:{
  clerk:{title:'Clerk',rank:0,permissions:[]},chair:{title:'Chair',rank:1,permissions:['appoint','treasury']}},
  members:{a:{role:'chair',joinedAt:0,standing:0}},objectives:{},open:true}]));
 s.economy={currencyUnit:'copper',balances:{a:3,crown:100,guild:20,district:90,market:80},
  professions:{commerce:{skills:['accounting'],qualifications:['license'],levels:[{cp:0,title:'Apprentice'},{cp:4,title:'Merchant'}]}}};
 s.goods={items:{grain:{name:'Grain',kind:'food'}},stocks:{a:{},crown:{},guild:{},district:{grain:40},market:{grain:25}},recipes:{}};
 s.civilianSettlements={district:{name:'West Ward',location:'yard',founder:'crown',food:'grain',population:100,storage:90,
  resident:96,displaced:4,allocated:0,productivity:30,stability:80,infrastructure:100,shortageDays:0,revision:0,
  governance:{confidence:{crown:70},grievances:0,serviceDays:{}}}};
 for(const [id,kind,parent] of [['realm','realm'],['world','world','realm'],['region','region','world']]){
  s.world.entities[id]=place(kind,id);
  const fact='fact-'+id;
  s.world.facts[fact]={entityId:id,text:'Known local geography',kind:'fact',discovery:'narrative',revision:0};
  (s.worldScopes??={})[id]={kind,fact,resistance:0,...(parent?{parent}:{}),...(kind==='region'?{locations:['yard']}:{})};
 }
 s.biospheres={region:{capacity:100,populations:{}}};validate(s);
 return register(s,{politicalGeography:{version:1,provinces:{
  uplands:{name:'Uplands',sovereign:'crown',seat:'yard',locations:['yard']}}}});
}
const inputs=()=>({region:'region',hub:'yard',source:'market',type:'farming',item:'grain',residents:2,
 civic:{founder:'crown',food:'grain',population:20,storage:80,provisions:6,productivity:25,coins:10},
 charter:{origin:'district',province:'uplands'}});
const grow=s=>register(s,{settlementDevelopment:{version:1}});
function ready(){
 const s=grow(world());s.civilianSettlements.district.development.prosperity=60;validate(s);return s;
}
function refuse(s,x=inputs(),principal='gm'){
 const before=structuredClone(s),r=resolveCurrent(s,command(s,'gm-expand',x),principal);
 assert.equal(r.result.status,'rejected');assert.equal(r.state,s);assert.deepEqual(s,before);
}

test('an unchartered historical settlement retains its own civic introduction without claiming territory',()=>{
 const s=world(),x=inputs();refuse(s);delete x.charter;
 const {n,w}=act(s,'gm-expand',x);
 assert.equal(provinceAt(n,w.settlement),undefined);
 assert.deepEqual(n.civilianSettlements.district,s.civilianSettlements.district);
 assert.equal(n.civilianSettlements[w.civilianSettlement].resident,20);
});
test('a charter moves a willing cohort and finite supplies within one province, preserving concealed entry',()=>{
 const s=ready(),x=inputs(),{n,w}=act(s,'gm-expand',x);
 const origin=n.civilianSettlements.district,c=n.civilianSettlements[w.civilianSettlement],shop=w.openingTransfer.to;
 assert.deepEqual([origin.resident,origin.population,origin.displaced,origin.allocated],[76,80,4,0]);
 assert.equal(c.resident,20);assert.equal(c.population+origin.population,100);
 assert.equal(c.development.prosperity,50);
 assert.deepEqual(w.charter,{origin:'district',province:'uplands',population:20});
 assert.equal(provinceAt(n,w.settlement),'uplands');assert.equal(regionAt(n,w.settlement),'region');
 assert.deepEqual([n.goods.stocks.market.grain,n.goods.stocks[shop].grain,n.goods.stocks[w.civilianSettlement].grain],[15,4,6]);
 assert.deepEqual([n.economy.balances.market,n.economy.balances[shop],n.economy.balances[w.civilianSettlement]],[50,20,10]);
 assert.deepEqual(n.goods.stocks.district,s.goods.stocks.district);
 assert.equal(w.residents.length,2);assert.deepEqual(n.actors.a,s.actors.a);
 assert.equal(publicBorderRoad(n,n.targets[w.settlement+'-enter']),false);
 assert.ok(!inspectLocalActions(n,'a','player').options.some(t=>t.targetId===w.settlement+'-enter'));
 n.expandedSettlements[w.settlement].charter.province='elsewhere';assert.throws(()=>validate(n));
});
test('unauthorised, forged and underfunded charters leave no settlement, spent stock or changed RNG',()=>{
 const s=ready();refuse(s,inputs(),'player');refuse(grow(world()));
 for(const alter of [x=>delete x.civic,x=>x.charter.origin='absent',x=>x.charter.province='elsewhere',
                     x=>x.civic.founder='guild',x=>x.charter.override=true,x=>{x.civic.population=25;x.civic.provisions=9;},
                     x=>x.civic.provisions=5,x=>x.civic.provisions=22,x=>x.civic.coins=61,x=>x.source='district']){
  const x=inputs();alter(x);refuse(s,x);
 }
 for(const alter of [n=>n.civilianSettlements.district.stability=40,n=>n.civilianSettlements.district.productivity=5,
                     n=>n.worldScopes.region.terrainIntegrity=30,n=>n.goods.stocks.district.grain=29,
                     n=>n.politicalGeography.provinces.uplands.sovereign='guild']){
  const n=structuredClone(s);alter(n);validate(n);refuse(n);
 }
});

test('a landed house can found during grace but loses expansion rights while in arrears',()=>{
 const s=ready();
 s.world.entities.crown.kind='noble-house';
 s.world.entities.port={kind:'city',name:'Port',summary:'Seat of the sovereign.',links:[],revision:0};
 s.families={crown:{organisation:'crown',law:[],succession:{descendantOf:'a'}}};
 s.world.facts['fact-crown']={entityId:'crown',kind:'fact',discovery:'narrative',text:'House law.',revision:0};
 s.kinship={a:{fact:'fact-crown',houses:['crown'],parents:[],birthOrder:1,legitimacy:'recognised',revision:0}};
 Object.assign(s.politicalGeography.provinces.uplands,{administration:'crown',sovereign:'guild'});
 const base=register(s,{politicalGeography:{version:1,provinces:{capital:{name:'Capital',seat:'port',sovereign:'guild',locations:['port']}}},
  economicExpansion:{version:1},enterpriseExpansion:{version:1},enterpriseGovernance:{version:1},
  enterpriseNetworks:{version:1},economicMobility:{version:1},economicPolitics:{version:1},
  estateCharters:{version:1,grants:{uplands:{liege:'capital',amount:5,termDays:90,firstDays:1}}}});
 base.time+=15*86400-1;
 const {n,w}=act(base,'gm-expand',inputs());
 assert.equal(provinceAt(n,w.settlement),'uplands');assert.deepEqual(n.estateCharters,base.estateCharters);
 base.time++;refuse(base);
});

test('a new charter receives built housing only after a builder travels and spends real stock at the new site',async()=>{
 const {settlementProfile}=await import('./settlement-development.mjs');
 const s=ready();
 s.economy.professions.joiner={skills:['joinery'],qualifications:[],levels:[{cp:0,title:'Builder'}]};
 s.actors.a.attribute=80;
 s.actors.a.career={joiner:{cp:0,skills:['joinery'],qualifications:[],reputation:0,mastery:{joinery:80}}};
 s.goods.items.oak={name:'Oak beams',kind:'material',material:{grade:2,rarity:'common',purity:100,condition:100,origin:'Haven',form:'beam',properties:{strength:90},traits:[]}};
 s.goods.items.saw={kind:'tool',name:'Wood saw'};
 s.goods.stocks.crown={oak:5,saw:1};
 const {n,w}=act(s,'gm-expand',inputs()),location=w.settlement,site='ford';
 const planning={architecture:{site,officer:'a',title:{name:'Ford houses',owner:'crown',location,units:10,fact:'fact-deed'},
  rooms:{homes:{name:'Settlers’ Row',units:5,batch:5,profession:'joiner',skill:'joinery',challenge:30,structure:'strength',
   inputs:{oak:1},tools:{saw:1},roles:['chair'],service:'housing',district:w.civilianSettlement}}}};
 const known=register(n,{facts:{'fact-deed':{entityId:location,kind:'fact',discovery:'narrative',text:'The charter sets aside the ford for the first five homes.'}}});
 const disclosed=act(known,'gm-reveal',{actorId:'a',facts:['fact-deed','fact-'+location]}).n;
 assert.equal(resolveCurrent(disclosed,command(disclosed,'gm-register',planning),'gm').result.status,'rejected');
 const go=(state,intent,targetId)=>{
  const q={...command(state,intent),actorId:'a',targetId};delete q.inputs;
  const done=resolveCurrent(state,q,'player');
  assert.ok(done.result.success,JSON.stringify(done.result).slice(0,260));validate(done.state);return done.state;
 };
 const arrival=go(disclosed,'move',location+'-enter'),plan=register(arrival,planning);
 const built=go(plan,'craft','build-ford-homes');
 assert.equal(settlementProfile(built,location).capacity,settlementProfile(arrival,location).capacity+5);
 assert.equal(built.goods.stocks.crown.oak,undefined);
 assert.equal(built.civilianSettlements[w.civilianSettlement].resident,20);
 assert.equal(built.civilianSettlements.district.resident,76);
});
