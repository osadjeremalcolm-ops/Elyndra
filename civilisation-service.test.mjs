import test from 'node:test';
import assert from 'node:assert/strict';
import {civicService,settleService,validateService} from './civilisation-service.mjs';

const day=86400;
function village(){
 const actor=()=>({location:'ford',living:{origin:'mortal',race:'human',
  health:{hp:100,stamina:100,injuries:[]}},mana:100,knowledge:[]});
 const c={name:'Stoneridge provisions',location:'ford',resident:100,displaced:0,allocated:0,
  population:100,food:'grain',productivity:15,infrastructure:100,stability:83,founder:'council',
  governance:{confidence:{council:60},grievances:0,serviceDays:{}},shortageDays:0,revision:0};
 return {time:170,revision:0,actors:{a:actor(),b:actor(),c:actor(),d:actor()},targets:{},
  goods:{stocks:{bank:{grain:40}}},economy:{balances:{a:10,b:10,bank:1}},
  civilianSettlements:{bank:c}};
}
const find=(s,id,kind='service-aid',path='ordinary')=>civicService(s,id).options.find(o=>o.kind===kind&&o.path===path);
function take(s,history,id,kind='service-aid',path='ordinary'){
 const choice=find(s,id,kind,path);
 assert.ok(choice,kind+' '+path);
 const targetId='order-'+(++s.revision),a=s.actors[id];
 s.targets[targetId]={location:a.location};
 if(choice.stamina)a.living.health.stamina-=choice.stamina;
 s.time+=choice.seconds;
 const option={...choice,actorId:id,targetId};
 const civic={kind,subject:choice.subject,actorId:id,targetId,path,at:s.time,...settleService(s,option)};
 const result={success:true,roll:null,revision:s.revision,elapsed:choice.seconds,
  staminaDelta:-choice.stamina,manaDelta:0,civic};
 history.push(result);validateService(s,history);
 return result;
}

test('Windholm volunteers use the existing district and no wage, stock, new resident or official service',()=>{
 const s=village(),prior=structuredClone(s),history=[];
 assert.ok(find(s,'a','service-prepare'));
 validateService(s,history);
 assert.deepEqual(s,prior);
 const rehearsal=take(s,history,'a','service-prepare');
 assert.equal(rehearsal.elapsed,1800);assert.equal(rehearsal.staminaDelta,-4);
 assert.deepEqual(civicService(s,'a').options,[]);
 assert.equal(find(s,'b','service-prepare'),undefined);
 s.martial={b:{proofs:['trained']}};
 s.actors.a.location='road';
 const relief=take(s,history,'b','service-aid','martial');
 assert.deepEqual([relief.civic.assisted,relief.elapsed,relief.staminaDelta],[true,1800,-7]);
 assert.equal(civicService(s,'c').assistsLeft,1);
 assert.equal(find(s,'c'),undefined);
 assert.deepEqual(s.civilianSettlements.bank,{...prior.civilianSettlements.bank,stability:84,revision:s.revision});
 assert.deepEqual(s.economy,prior.economy);assert.deepEqual(s.goods,prior.goods);
 s.time+=day;
 assert.equal(find(s,'b').assisted,false);
 assert.equal(take(s,history,'c').civic.assisted,true);
 assert.ok(find(s,'d','service-prepare'));
 s.time+=day;
 assert.equal(find(s,'d').assisted,false);
});

test('Eight personal disciplines offer their own practical methods only after individual attainment',()=>{
 const affinities={martial:'damage',arcane:'provisions',soul:'grievances',runic:'damage',
  dimensional:'displacement',transmutation:'provisions',covenant:'displacement',mysticism:'grievances'};
 const tasks=new Set();
 for(const [path,issue] of Object.entries(affinities)){
  const s=village(),c=s.civilianSettlements.bank,history=[];
  const r={circle:0,order:0,proofs:[]};
  s[path==='soul'?'souls':path]={a:r};
  assert.ok(!find(s,'a','service-aid',path));
  r.circle=r.order=1;r.proofs.push('earned');
  const ordinary=find(s,'a','service-aid',path);
  assert.ok(!find(s,'b','service-aid',path));
  if(issue==='damage')c.infrastructure=60;
  if(issue==='provisions')s.goods.stocks.bank.grain=3;
  if(issue==='displacement'){c.resident-=20;c.displaced=20;}
  if(issue==='grievances')c.governance.grievances=52;
  const before=structuredClone(c),quote=find(s,'a','service-aid',path);
  assert.equal(quote.issue,issue);
  assert.equal(quote.seconds,ordinary.seconds-600);
  tasks.add(quote.description);
  take(s,history,'a','service-aid',path);
  assert.deepEqual(c,{...before,revision:1,stability:84});
  assert.equal(s.actors.a.mana,100);
  assert.deepEqual(r.proofs,['earned']);
 }
 assert.equal(tasks.size,8);
});

test('A hybrid has one shift across districts, and Builders remain Runic even at a relief post',()=>{
 const s=village(),history=[];
 s.arcane={a:{circle:1},b:{circle:1}};
 s.runic={a:{order:1},b:{order:1}};
 s.actors.b.living.race='builder';
 assert.ok(find(s,'a','service-aid','arcane'));
 assert.ok(find(s,'a','service-aid','runic'));
 assert.ok(!find(s,'b','service-aid','arcane'));
 assert.ok(find(s,'b','service-aid','runic'));
 take(s,history,'a','service-prepare','arcane');
 s.civilianSettlements.port={...s.civilianSettlements.bank,location:'sea'};
 s.goods.stocks.port={grain:100};
 s.actors.a.location='sea';
 assert.equal(find(s,'a','service-aid','runic'),undefined);
 s.time+=day;
 assert.equal(find(s,'a','service-aid','runic').assisted,false);
});

test('A permanent wage programme cannot be displaced by stacking volunteer work above the cap',()=>{
 const s=village(),history=[];
 s.civilianSettlements.bank.stability=89;
 take(s,history,'a');
 s.time+=day;
 assert.ok(!find(s,'b'));
 take(s,history,'b','service-prepare');
 const until=civicService(s,'a').preparedUntil;
 s.civilianSettlements.bank.stability=55;
 s.time=until-100;
 assert.equal(find(s,'c').assisted,false);
 s.time=until;
 assert.ok(find(s,'c','service-prepare'));
 assert.equal(civicService(s,'c').assistsLeft,undefined);
 s.time=day*10-100;
 assert.deepEqual(civicService(s,'c').options,[]);
});

test('Availability respects a living presence, an inhabited site and each worker’s own condition',()=>{
 const s=village(),c=s.civilianSettlements.bank;
 s.actors.a.location='distant';
 s.actors.b.living.health.stamina=0;
 s.actors.c.living.health.injuries.push({blocks:['exertion']});
 s.actors.d.possession={director:'x'};
 for(const id of Object.keys(s.actors))assert.deepEqual(civicService(s,id).options,[]);
 delete s.actors.d.possession;
 delete s.actors.d.living.health.stamina;
 assert.equal(take(s,[],'d','service-prepare').civic.unmetered,true);
 c.resident=0;c.allocated=100;
 s.time+=day;
 assert.deepEqual(civicService(s,'d').options,[]);
 c.displaced=20;c.allocated=80;
 assert.equal(find(s,'d').issue,'displacement');
 assert.equal(find(s,'d').assisted,false);
});

test('Replaying volunteer records rejects false refunds, extra shifts and fabricated preparation',()=>{
 const s=village(),history=[];
 take(s,history,'a','service-prepare');
 take(s,history,'b');
 for(const change of [
  h=>h[1].staminaDelta=0,h=>h[1].elapsed--,h=>h[1].civic.stability++,
  h=>h[1].civic.assisted=false,h=>h[1].civic.actorId='a',
  h=>h.push(h[1]),h=>h.shift()
 ]){
  const forged=structuredClone(history);change(forged);
  assert.throws(()=>validateService(s,forged));
 }
 s.civilianService.districts.bank.drill.workers=[];
 assert.throws(()=>validateService(s,history));
});

test('A local host can guide a visitor for a complete shift, independent of the drill crew',()=>{
 const s=village(),h=[];
 const welcome={site:'ford',host:'a',at:s.time-10,revision:s.revision,until:s.time+3600};
 s.civilHomes={homes:{a:{site:'ford'},b:{site:'port'}},welcomes:{b:welcome}};
 assert.equal(find(s,'b').seconds,3480);
 assert.equal(find(s,'b','service-prepare').seconds,1680);
 welcome.until--;
 assert.equal(find(s,'b').seconds,3600);
 welcome.until+=day;
 s.actors.a.location='road';assert.ok(!find(s,'b').guided);
 s.actors.a.location='ford';
 s.actors.a.living.health.hp=0;assert.ok(!find(s,'b').guided);
 s.actors.a.living.health.hp=100;
 s.civilHomes.homes.a.site='port';assert.ok(!find(s,'b').guided);
 s.civilHomes.homes.a.site='ford';
 s.civilHomes.homes.b.site='ford';assert.ok(!find(s,'b').guided);
 delete s.civilHomes.homes.b;
 const prep=take(s,h,'c','service-prepare');
 assert.equal(prep.civic.guided,false);
 const relief=take(s,h,'b');
 assert.ok(relief.civic.guided&&relief.civic.assisted);
 assert.equal(relief.elapsed,3600-900-120);
 assert.equal(relief.staminaDelta,-5);
 delete s.civilHomes;s.time+=day;
 validateService(s,h);
 const forged=structuredClone(h);forged[1].civic.guided=false;
 assert.throws(()=>validateService(s,forged));
});
