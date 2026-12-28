import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolveCurrent,validate,inspectLocalActions,decodeCurrent} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {careerLabel,installCareers,validateCareers} from './career-mobility.mjs';

const policies={economicExpansion:{version:1},enterpriseExpansion:{version:1},enterpriseGovernance:{version:1},
 enterpriseNetworks:{version:1},economicMobility:{version:1}};
const registry=s=>s.economy.circulation.enterprises.mobility.work;
const posts=s=>[false,true].map(senior=>Object.keys(registry(s).posts).find(k=>registry(s).posts[k].senior===senior));
const open=s=>posts(s).map(id=>s.targets[id].profession.uses);
const purse=s=>Object.values(s.economy.balances).reduce((a,b)=>a+b,0);
function run(s,intent,target,actorId='a'){
 const q={campaignId:s.campaignId,requestId:'shop-'+s.revision,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,
  ...(intent==='gm-register'?{inputs:target}:{actorId,targetId:target})};
 const principal=intent==='gm-register'?'gm':'player',before=structuredClone(s);
 const {state:n,result:r}=resolveCurrent(s,q,principal);
 assert.equal(r.status,'committed',r.reason);validate(n);
 assert.deepEqual(s,before);assert.equal(purse(n),purse(s));
 assert.deepEqual(resolveCurrent(n,q,principal).state,n);
 return n;
}
function market(funds=50){
 const s=currentFixture('demand');
 for(const id of ['a','b'])s.actors[id]={controller:'player',location:'yard',mana:100,attribute:40,proficiency:2,knowledge:[],living:ordinaryHuman(id==='a'?'Worker':'Customer')};
 const entity=(name,kind,links=[])=>({name,kind,summary:name,revision:0,links});
 s.world={gm:'gm',entities:{yard:entity('Yard','place'),port:entity('Port','place'),
  mill:entity('Mill','shop',[{kind:'entity',id:'yard'},{kind:'entity',id:'port'}])},facts:{}};
 s.economy={currencyUnit:'copper',balances:{a:10,b:25,mill:funds},professions:{
  milling:{skills:['grinding','sorting'],qualifications:['inspector']}}};
 s.goods={items:{grain:{kind:'material',name:'Grain'},flour:{kind:'material',name:'Flour'}},
  stocks:{a:{},b:{},mill:{grain:6,flour:4}},recipes:{meal:{inputs:{grain:1},outputs:{flour:1},tools:{},failure:{}}}};
 const counter=(item,location='yard')=>({location,progress:0,goods:{kind:'buy',vendor:'mill',item,price:2,quantity:1,cost:0,dc:0,seconds:60,uses:8}});
 s.targets.flour=counter('flour');s.targets.grain=counter('grain');s.targets.port=counter('flour','port');
 validate(s);return s;
}
const work=(extra={})=>({location:'yard',progress:0,profession:{kind:'work',employer:'mill',profession:'milling',skill:'grinding',
 wage:2,fee:0,requiresSkills:[],requiresQualifications:[],reputation:0,cost:1,seconds:120,dc:1,uses:1,...extra}});
const adopted=(s,extra={})=>run(s,'gm-register',{...policies,targets:{grind:work()},...extra});
const purchase=(s,counter='flour')=>run(s,'buy',counter,'b');

test('a public local trade can sustain junior and skilled openings beyond the original trades',()=>{
 const s=adopted(market()),[junior,lead]=posts(s);
 assert.deepEqual(open(s),[0,0]);assert.equal(s.actors.a.career,undefined);
 assert.equal(registry(s).posts[junior].source,'grind');
 assert.equal(careerLabel(s,junior),'Junior grinding · Mill');
 assert.equal(s.targets[lead].profession.minimumMastery.grinding,20);
 assert.deepEqual(installCareers(s),[]);
 const n=run(s,'work','grind');
 assert.deepEqual(open(n),[1,0]);assert.deepEqual(n.actors.a.career.milling.skills,['grinding']);
 assert.deepEqual(n.actors.a.career.milling.qualifications,[]);
 assert.equal(registry(n).experience.a,1);assert.equal(n.economy.balances.a,12);
 const trained=run(n,'work',junior);
 assert.deepEqual(open(trained),[0,0]);assert.equal(trained.economy.balances.a,14);
 assert.deepEqual(installCareers(trained),[]);
 const again=purchase(decodeCurrent(JSON.stringify(trained),s.campaignId));
 assert.deepEqual(open(again),[1,0]);assert.equal(again.economy.balances.a,14);
 assert.ok(inspectLocalActions(again,'a','player').options.some(x=>x.targetId===junior&&x.wage===2));
 // The promotion comes from successful work with real sales between
 // openings. The junior post never renews itself.
 let next=again,shifts=2;
 while(!open(next)[1]&&shifts<10){
  assert.deepEqual(open(next),[1,0]);
  const worked=run(next,'work',junior);shifts++;
  assert.deepEqual(open(worked),[0,0]);
  next=purchase(worked);
 }
 assert.ok(next.actors.a.career.milling.mastery.grinding>=20);
 assert.deepEqual(open(next),[0,1]);
 const paid=run(next,'work',lead);
 assert.equal(paid.economy.balances.a,10+shifts*2+4);assert.deepEqual(open(paid),[0,0]);
 assert.equal(paid.economy.circulation.books.mill.payroll,shifts*2+4);
});
test('demand follows the actual branch and product while existing commitments remain funded',()=>{
 const s=adopted(market(),{productionOrders:{grind:{recipe:'meal',limit:8}}});
 const other=purchase(s,'grain');assert.deepEqual(open(other),[0,0]);
 other.actors.b.location='port';const distant=purchase(other,'port');assert.deepEqual(open(distant),[0,0]);
 distant.actors.b.location='yard';const sold=purchase(distant);assert.deepEqual(open(sold),[0,1]);
 const worker=run(sold,'work','grind');
 assert.deepEqual(open(worker),[1,1]);
 assert.deepEqual(worker.goods.stocks.mill,{grain:4,flour:3});
 assert.equal(worker.economy.circulation.books.mill.payroll,2);
});
test('absent, incapacitated and unsuccessful workers neither reserve work nor change its terms',()=>{
 const s=adopted(market());
 const worker=run(run(s,'work','grind'),'work',posts(s)[0]);
 for(const edit of [a=>a.location='port',a=>a.living.health.hp=0]){
  const n=structuredClone(worker);edit(n.actors.a);assert.deepEqual(open(purchase(n)),[0,1]);
 }
 const n=structuredClone(s);n.actors.a.attribute=1;n.actors.a.proficiency=0;n.targets.grind.profession.dc=9;n.rng=1;
 const failed=run(n,'work','grind');assert.equal(registry(failed).experience.a,undefined);
 assert.deepEqual(open(failed),[0,0]);assert.deepEqual(open(purchase(failed)),[0,1]);
});
test('no substitute training for restricted roles, protected methods, other branches or closed jobs',()=>{
 for(const edit of [t=>t.profession.requiresQualifications=['inspector'],t=>t.profession.requiresSkills=['sorting'],
   t=>t.profession.recognition={reputation:20},t=>t.profession.minimumMastery={grinding:50},
   t=>t.profession.minimumReputation=1,t=>t.location='port',t=>t.profession.uses=0]){
  const grind=work();edit(grind);
  const s=adopted(market(),{targets:{grind}});assert.deepEqual(registry(s).posts,{});
 }
 const s=market();
 s.world.facts['fact-method']={entityId:'mill',kind:'fact',revision:0,discovery:'resolved',text:'A secret grind.'};
 s.economy.professions.milling.techniques={grinding:{name:'Fine grind',source:'fact-method',foundations:{sorting:20}}};
 const n=adopted(s,{targets:{grind:work({development:{skills:['grinding'],challenge:40}})}});
 assert.deepEqual(registry(n).posts,{});
 const publicShop=adopted(market());
 publicShop.targets.grind.profession.recognition={reputation:20};
 assert.throws(()=>validateCareers(publicShop),/invalid paid opportunity/);
});
test('standing payroll and procurement keep priority over a new vacancy',()=>{
 const s=market(16);s.goods.stocks.mill.flour=1;
 const n=adopted(s,{productionOrders:{grind:{recipe:'meal',limit:8}},
  procurementOrders:{bids:{job:'grind',batches:2,item:'grain',quantity:1,price:7}}});
 const paid=run(n,'work','grind');assert.deepEqual(open(paid),[0,0]);
 assert.deepEqual(open(purchase(paid)),[0,0]);
 assert.equal(paid.economy.balances.mill,14);assert.equal(paid.economy.circulation.books.mill.payroll,2);
});

test('the same employer can invite ordinary practice without revealing another worker’s knowledge',()=>{
 const s=market();
 s.world.facts['fact-tools']={entityId:'mill',kind:'fact',revision:0,discovery:'narrative',text:'The mill is recruiting.'};
 for(const id of ['flour','port','grain'])s.targets[id].goods.requiresKnowledge=['fact-tools'];
 s.actors.a.knowledge.push('fact-tools');
 const n=adopted(s,{targets:{grind:work({requiresKnowledge:['fact-tools']})}});
 const after=run(n,'work','grind'),[junior]=posts(after);
 after.actors.b.career={milling:{skills:['grinding'],qualifications:[],reputation:0}};
 assert.equal(after.targets[junior].profession.uses,1);
 assert.equal(inspectLocalActions(after,'b','player').options.some(o=>o.targetId===junior),false);
 assert.equal(inspectLocalActions(after,'a','player').options.some(o=>o.targetId===junior),true);
 assert.deepEqual(after.actors.b.knowledge,[]);
});
test('a restricted service alone cannot teach its protected subject as routine accounting',()=>{
 const s=market();delete s.targets.flour;delete s.targets.grain;delete s.targets.port;
 s.economy.professions.commerce={skills:['accounting'],qualifications:['licence']};
 const taken=adopted(s,{targets:{book:work({profession:'commerce',skill:'accounting',requiresQualifications:['licence']})}});
 assert.deepEqual(registry(taken).posts,{});
});
