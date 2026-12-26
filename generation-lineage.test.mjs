import {civicScene} from './civilisation.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import {generationView,generationAtlas,settleGeneration,validateGeneration} from './generation-lineage.mjs';
import {YEAR} from './species.mjs';
import {createStartingWorld} from './starting-world.mjs';
import {resolveCurrent,validate,civilisationContext} from './engine.mjs';
import {gameplayActionWindows} from './system-windows.mjs';

const source='fact-culture-ford',site='ford';
function family(){
 const actors={},lifecycles={};
 for(const [id,years] of [['elder',61],['next',25],['child',5]]){
  actors[id]={location:site,living:{name:id,race:'human',origin:'mortal',health:{hp:100,stamina:60,injuries:[]}},knowledge:[],mana:70};
  lifecycles[id]={ageSeconds:years*YEAR,registeredAt:0};
 }
 const facts={[source]:{entityId:site,kind:'fact',discovery:'narrative',revision:1,
  text:'The ford keepers opened the old gate each winter.'}};
 actors.elder.knowledge.push(source);
 const study={origin:site,type:'custom',revision:2,at:12};
 const s={actors,lifecycles,time:60,revision:3,targets:{},world:{facts,entities:{
  ford:{kind:'village',name:'Stone Ford'},bridge:{kind:'town',name:'High Bridge'}}},
  kinship:{next:{parents:['elder']},child:{parents:['next']}},
  civilMemory:{studies:{elder:{[source]:study}}}};
 return {s,events:[]};
}
function choice(d,id,verb,path,subject){
 return generationView(d.s,id).options.find(v=>v.kind==='generation-'+verb&&v.path===path&&(!subject||v.subject===subject));
}
function take(d,id,verb,path,subject){
 const {s,events}=d;
 const o=choice(d,id,verb,path,subject);
 assert.ok(o,'missing '+[id,verb,path,subject]);
 const targetId='invitation-'+(++s.revision),actor=s.actors[id];
 s.targets[targetId]={location:actor.location};
 s.time+=o.seconds;
 if(o.stamina)actor.living.health.stamina-=o.stamina;
 const x={actorId:id,targetId,kind:o.kind,subject:o.subject,...(path?{path}:{}),at:s.time,
  ...settleGeneration(s,{...o,actorId:id,targetId})};
 const r={civic:x,elapsed:o.seconds,revision:s.revision,success:true,roll:null,staminaDelta:-o.stamina,
  manaDelta:0,discovery:{learned:x.learned}};
 events.push(r);
 validateGeneration(s,events);
 return x;
}

test('A private family telling survives a death and a move. Only study at the source allows a comparison',()=>{
 const d=family(),{s,events}=d;
 const ask=take(d,'next','ask',undefined,'elder');
 assert.equal(ask.tie,'parent');
 const offer=take(d,'elder','tell','ordinary');
 assert.deepEqual(s.actors.next.knowledge,[]);
 assert.equal(s.world.facts[offer.subject],undefined);
 const x=take(d,'next','hear');
 assert.deepEqual(s.actors.next.knowledge,[offer.subject]);
 assert.deepEqual(x.learned,s.actors.next.knowledge);
 assert.equal(s.actors.next.knowledge.includes(source),false);
 assert.ok(!choice(d,'next','compare'));
 s.lifecycles.elder.death={time:s.time};
 s.actors.elder.living.health.hp=0;
 s.actors.next.knowledge.push(source);
 assert.ok(!choice(d,'next','compare'));
 s.civilMemory.studies.next={[source]:{type:'custom',origin:site,at:s.time,revision:++s.revision}};
 s.actors.next.location='bridge';
 assert.ok(!choice(d,'next','compare'));
 s.actors.next.location=site;
 s.civilMemory.studies.next[source].origin='bridge';
 assert.ok(!choice(d,'next','compare'));
 s.civilMemory.studies.next[source].origin=site;
 take(d,'next','compare');
 assert.ok(!choice(d,'next','compare'));
 s.actors.next.location=s.actors.child.location='bridge';
 take(d,'child','ask',undefined,'next');
 assert.equal(choice(d,'next','tell','ordinary').seconds,720);
 take(d,'next','tell','ordinary');
 take(d,'child','hear');
 const {transmissions:chain}=generationAtlas(s);
 assert.equal(chain.length,2);assert.equal(chain[1].depth,2);
 assert.equal(chain[1].origin,site);assert.equal(chain[1].site,'bridge');
 assert.equal(chain[1].via,chain[0].fact);
 assert.ok(!s.actors.child.knowledge.includes(source));
 assert.deepEqual(s.actors.child.knowledge,[chain[1].fact]);
 validateGeneration(JSON.parse(JSON.stringify(s)),events);
 for(const change of [
  (v,r)=>r[0].staminaDelta=0,(v,r)=>r[1].elapsed--,(v,r)=>r[2].civic.teller='child',
  (v,r)=>r[2].discovery.learned=[],v=>v.actors.child.knowledge.pop(),
  v=>v.generationLines.heard.child[source].depth=11,v=>v.world.facts[chain[0].fact].text='A later invention.',
  v=>delete v.civilMemory.studies.elder[source]
 ]){
  const [v,r]=structuredClone([s,events]);
  change(v,r);
  assert.throws(()=>validateGeneration(v,r));
 }
});
test('Both participants have an independent choice, a deadline and a live presence',()=>{
 const d=family(),{s}=d;
 take(d,'next','ask');
 take(d,'elder','decline');
 take(d,'next','ask');
 take(d,'next','cancel');
 take(d,'next','ask');
 take(d,'elder','tell','ordinary');
 take(d,'elder','withdraw');
 take(d,'next','ask');
 take(d,'elder','tell','ordinary');
 take(d,'next','refuse');
 take(d,'next','ask');
 s.actors.elder.agency={relationships:{next:{resentment:90}}};
 assert.ok(!choice(d,'elder','tell','ordinary'));
 assert.ok(choice(d,'elder','decline'));
 delete s.actors.elder.agency;
 take(d,'elder','tell','ordinary');
 s.actors.elder.location='bridge';
 assert.ok(!choice(d,'next','hear'));
 s.actors.elder.location=site;
 s.actors.elder.possession={};
 assert.ok(!choice(d,'next','hear'));
 delete s.actors.elder.possession;
 s.time=s.generationLines.requests.next.until-1;
 assert.ok(!choice(d,'next','hear'));
 s.time++;
 assert.ok(choice(d,'next','ask'));
 assert.deepEqual(s.actors.next.knowledge,[]);
});
test('Ordinary and all eight attained paths can transmit a disputed account without making it evidence',()=>{
 const styles=new Set();
 for(const path of ['ordinary','martial','arcane','soul','runic','dimensional','transmutation','covenant','mysticism']){
  const d=family(),{s}=d;
  s.world.facts[source].kind='belief';
  take(d,'next','ask');
  if(path!=='ordinary'){
   const row={proofs:[],order:0,circle:0};
   s[path==='soul'?'souls':path]={elder:row};
   assert.ok(!choice(d,'elder','tell',path));
   row.proofs.push('earned');row.order=row.circle=1;
  }
  const before=structuredClone(s.actors.next.living);
  const original=structuredClone(s.world.facts[source]);
  take(d,'elder','tell',path);
  const x=take(d,'next','hear'),v=s.world.facts[x.learned[0]];
  assert.equal(v.kind,'belief');
  assert.match(v.text,/Disputed tradition/);
  styles.add(v.text);
  assert.equal(s.actors.next.mana,70);
  assert.equal(s.actors.next.living.health.hp,before.health.hp);
  assert.deepEqual(s.world.facts[source],original);
  assert.deepEqual(generationAtlas(s).people.find(t=>t.id==='next').paths,[]);
 }
 assert.equal(styles.size,9);
});
test('Named generations update from actual birthdays, descent, care and deaths, even without a written tradition',()=>{
 const d=family(),{s}=d;
 s.populationOrigins={child:{kind:'birth',location:site,time:0}};
 s.kinship.child.caregivers={elder:{sinceAge:3}};
 s.actors.next.living.race='elf';
 const original=structuredClone(s);
 const v=generationAtlas(s);
 assert.equal(v.totals.named,3);assert.equal(v.totals.children,2);
 assert.equal(v.totals.births,1);
 const elder=v.people.find(r=>r.id==='elder'),elf=v.people.find(r=>r.id==='next');
 assert.deepEqual(elder.children,['next']);assert.deepEqual(elder.wards,['child']);
 assert.equal(elf.typicalYears,350);assert.equal(elf.adultYears,30);
 assert.deepEqual(s,original);
 s.time+=16*YEAR;
 assert.equal(generationAtlas(s).totals.adults,3);
 s.lifecycles.elder.death={time:s.time};
 s.time+=200*YEAR;
 delete s.civilMemory;
 const y=generationAtlas(s);
 assert.equal(y.people.find(r=>r.id==='elder').years,77);
 assert.equal(y.totals.deceased,1);
 assert.deepEqual(generationView(s,'next').options,[]);
});
test('Minor students can listen. A real completed mentor can bridge a shorter age gap but an invitation cannot',()=>{
 const d=family(),{s}=d;
 delete s.kinship.next;
 s.lifecycles.elder.ageSeconds=29*YEAR;
 s.lifecycles.child.ageSeconds=2*YEAR;
 assert.ok(!choice(d,'child','ask'));
 const link={id:'first',kind:'accepted',student:'next',mentor:'elder',until:s.time+3600};
 s.history={invitation:{result:{success:true,social:{mentorship:link}}}};
 assert.ok(!choice(d,'next','ask'));
 s.history.lesson={result:{success:true,trainingMentorship:{id:'first'}}};
 assert.equal(choice(d,'next','ask').tie,'teacher');
 take(d,'next','ask');
 s.actors.elder.living.race='builder';
 const proofs=['earned'];
 s.runic={elder:{order:1,proofs}};s.arcane={elder:{circle:2,proofs}};
 assert.ok(!choice(d,'elder','tell','arcane'));
 delete s.actors.elder.living.health.stamina;
 assert.equal(choice(d,'elder','tell','runic').stamina,0);
 take(d,'elder','tell','runic');
 take(d,'next','hear');
});

test('Highmere retains an authenticated telling separately from both readings of the water gauge',()=>{
 let s=createStartingWorld({campaignId:'family-line',playerName:'Ail',region:'valedorn'});
 const teller='guild-scholars-leader';
 const choose=(id,k,subject,path)=>civilisationContext(s,id).options.find(o=>
  o.kind===k&&(!subject||o.subject===subject)&&path===o.path);
 function act(id,k,subject,path){
  const o=choose(id,k,subject,path);
  assert.ok(o,'missing '+[id,k,subject,path]);
  const q={campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,
   requestId:'line-'+s.revision,actorId:id,targetId:o.targetId,intent:'attempt'};
  const who=id==='a'?'player':'gm';
  if(k==='generation-hear')assert.equal(resolveCurrent(s,q,'gm').result.status,'rejected');
  const {state:n,result:r}=resolveCurrent(s,q,who);
  assert.equal(r.status,'committed',r.reason);
  assert.equal(r.roll,null);assert.equal(n.time-s.time,o.seconds);
  assert.equal(r.staminaDelta??0,o.stamina?-o.stamina:0);
  if(k.startsWith('generation-'))assert.match(JSON.stringify(gameplayActionWindows(r).windows),/Living memory/);
  assert.deepEqual(resolveCurrent(n,q,who).result,r);
  validate(n);s=n;
  return r.civic;
 }
 const {subject}=act(teller,'legacy-read');
 act('a','generation-ask',teller);
 const offered=act(teller,'generation-tell',null,'ordinary');
 assert.ok(!s.world.facts[offered.subject]);
 const cue=civicScene(s,'a').civicLife.story;
 assert.deepEqual(cue.map(o=>o.targetId).sort(),['generation-hear','generation-refuse'].map(k=>choose('a',k).targetId).sort());
 assert.ok(!JSON.stringify(cue).includes(s.world.facts[subject].text));
 assert.ok(!civicScene(s,teller).civicLife?.story);
 const x=act('a','generation-hear',teller);
 assert.ok(!civicScene(s,'a').civicLife?.story);
 assert.ok(s.actors.a.knowledge.includes(x.learned[0]));
 assert.ok(!s.actors.a.knowledge.includes(subject));
 assert.ok(!choose('a','generation-compare'));
 act('a','legacy-read',subject);
 act('a','generation-compare',subject);
 const n=JSON.parse(JSON.stringify(s));validate(n);
 assert.equal(n.generationLines.heard.a[subject].checkedRevision,n.revision);
 n.generationLines.heard.a[subject].teller='a';
 assert.throws(()=>validate(n),/generational/);
});
