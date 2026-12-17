import {test} from 'node:test';
import {fundingCeiling} from './combat-endurance.mjs';
import assert from 'node:assert/strict';
import {candidateMysticismLaw,withMiddleMysticism,withAdvancedMysticism,withApexMysticism,withTranscendentMysticism,mysticismTotal,registerMysticism,validateMysticism,validateMysticismTarget,prepareMysticism,applyMysticism,mysticismView} from './mysticism.mjs';
const a='a',g='god',b='b',site='shrine';
import {withMysticismIdentity as currentMysticismIdentity} from './mysticism-identity.mjs';
import {withMysticismRefinement as currentMysticismRefinement} from './mysticism-refinement.mjs';
import {growEmbodiedHealth,growEndurance} from './physical-health.mjs';
function setup(profile='F',current=false){const actor=(location,knowledge=[])=>({location,mana:current?1000000:1000,knowledge,living:{health:current?{hp:100,maxHp:100,stamina:100,maxStamina:100,injuries:[]}:{hp:10,maxHp:10,injuries:[]}}});const s={...(current?{embodiedAscension:true}:{}),time:0,rng:1234,actors:{a:actor('temple',['shrine-fact']),god:actor('heaven',['shrine-fact']),b:actor('temple'),other:actor('heaven')},targets:{},divinities:{god:{dp:7}},world:{facts:{'shrine-fact':{kind:'fact',entityId:site}}}};let law=withTranscendentMysticism(withApexMysticism(withAdvancedMysticism(withMiddleMysticism(candidateMysticismLaw()))));if(current)law=currentMysticismRefinement(currentMysticismIdentity(law));registerMysticism(s,{mysticismLaws:{my:law},mysticismSites:{[site]:{law:'my',patron:g,location:'temple',fact:'shrine-fact'}},mysticismEnroll:{a:{law:'my',talent:{group:'faith',disciplines:['mysticism'],profile},...(current?{focus:'vessel'}:{})}}});validateMysticism(s);return s;}
const t=(kind,extra={},location='temple')=>({location,progress:0,mysticism:{law:'my',kind,seconds:3,dc:12,...(kind==='assess'?{}:{site}),...extra}});
const petition=(purpose,beneficiary)=>t('petition',{purpose,...(beneficiary?{beneficiary}:{})});const answer=(kind='answer')=>t(kind,{subject:a},'heaven');
const plan=(s,x,who=a)=>prepareMysticism(s,{actorId:who,targetId:Object.keys(s.targets).find(k=>s.targets[k]===x)},x);
function act(s,x,who=a,success=true){validateMysticismTarget(s,x);const p=plan(s,x,who);assert.equal(p.reason,undefined,JSON.stringify({x,who,p}));assert.ok(s.actors[who].mana>=p.action.cost);const before=s.embodiedAscension?structuredClone(s):null;s.actors[who].mana-=p.action.cost;s.time+=p.action.seconds;const r=applyMysticism(s,{actorId:who,targetId:Object.keys(s.targets).find(k=>s.targets[k]===x)},p,success);if(before){growEmbodiedHealth(before,s,who);growEndurance(before,s,who);}validateMysticism(s);return r;}
const m=s=>s.mysticism.a,grade=s=>m(s).proofs.length,approve=(s,purpose,beneficiary)=>{act(s,petition(purpose,beneficiary));act(s,answer(),g);};
function consecrate(s){approve(s,'communion');act(s,t('commune'));act(s,t('consecrate'));return s;}
function charge(s){while(m(s).charge<12)act(s,t('prepare-rite',{amount:3}));}
function bless(s){consecrate(s);charge(s);approve(s,'benediction');act(s,t('benediction'));return s;}
const use={location:'temple',progress:0,context:{actorId:a,seconds:5,cost:2,dc:12,uses:1,requiresKnowledge:[],successFacts:[]},mysticismUse:{law:'my',site}};
function rite(s,purpose,kind){charge(s);approve(s,purpose);act(s,t(kind));return s;}
function fourth(){const s=bless(setup('SS'));charge(s);approve(s,'intercession',b);act(s,t('offer-intercession'));act(s,t('accept-intercession'),b);return s;}
function vessel(){return rite(fourth(),'vessel','form-vessel');}
function manifest(){return rite(vessel(),'manifestation','manifest');}
function mission(s,id='mission',mode='legate',actorId=a,location='temple'){return s.targets[id]={...use,location,context:{...use.context,actorId},mysticismUse:{...use.mysticismUse,mode}};}
function authorise(s,id='mission'){act(s,t('petition',{purpose:'legate',mission:id}));act(s,answer(),g);}
function legate(){const s=manifest(),x=mission(s);authorise(s);act(s,x);return s;}
function sanctified(){return rite(legate(),'sanctification','sanctify');}
function healMission(s,purpose='miracle',id='heal'){s.actors.b.living.health.hp=2;s.actors.b.living.health.injuries=[{id:'scar'}];return s.targets[id]=t('perform-miracle',{subject:a,patient:b,purpose,...(purpose==='ministry'?{organisation:'church',fee:15}:{})});}
function approveMission(s,purpose,id){act(s,t('petition',{purpose,mission:id}));act(s,answer(),g);}
function fill(s){while(m(s).charge<18)act(s,t('prepare-rite',{amount:3}));}
function offer(s,id='heal'){act(s,t('offer-miracle',{mission:id}));}
function accept(s,id='heal'){act(s,t('accept-miracle',{mission:id}),b);}
function ninth(){const s=sanctified(),x=healMission(s);fill(s);approveMission(s,'miracle','heal');offer(s);accept(s);act(s,x);return s;}
function tenth(){const s=ninth();fill(s);approve(s,'domain');act(s,t('establish-domain'));return s;}
function eleventh(){const s=tenth(),x=mission(s,'mandate','mandate');fill(s);approveMission(s,'mandate','mandate');act(s,x);return s;}
function ministry(){const s=eleventh();s.actors.manager=structuredClone(s.actors.b);s.organisations={church:{roles:{steward:{permissions:['treasury']},guest:{permissions:[]}},members:{manager:{role:'steward'}}}};s.economy={balances:{church:100,a:0}};const x=healMission(s,'ministry','service');fill(s);approveMission(s,'ministry','service');offer(s,'service');accept(s,'service');return {s,x};}
function twelfth(){const {s,x}=ministry();act(s,t('approve-ministry',{mission:'service'}),'manager');act(s,x);return s;}
function restoreMission(s,id='restore',injury='scar'){return s.targets[id]=t('restore-injury',{subject:a,patient:b,injury});}
function offerRestoration(s,id='restore'){act(s,t('offer-restoration',{mission:id}));}
function acceptRestoration(s,id='restore'){act(s,t('accept-restoration',{mission:id}),b);}
function thirteen(){const s=twelfth(),x=restoreMission(s);fill(s);approveMission(s,'restoration','restore');offerRestoration(s);acceptRestoration(s);act(s,x);return s;}
function fourteen(){const s=thirteen();fill(s);approve(s,'incarnation');act(s,t('incarnate'));return s;}
function fifteen(){const s=fourteen(),x=mission(s,'sovereign','sovereign');fill(s);approveMission(s,'sovereignty','sovereign');act(s,x);return s;}
function renewDomain(s){act(s,t('revoke-domain',{subject:a},'heaven'),g);if(m(s).manifestation.remaining>0&&m(s).manifestation.until>s.time)act(s,t('dismiss-manifestation'));fill(s);approve(s,'manifestation');act(s,t('manifest'));fill(s);approve(s,'sanctification');act(s,t('sanctify'));fill(s);approve(s,'domain');act(s,t('establish-domain'));return s;}
function destination(s){s.world.facts['other-shrine-fact']={kind:'fact',entityId:'other-shrine'};s.actors.god.knowledge.push('other-shrine-fact');s.actors.a.knowledge.push('other-shrine-fact');registerMysticism(s,{mysticismSites:{'other-shrine':{law:'my',patron:g,location:'hill',fact:'other-shrine-fact'}}});return s.targets.link=t('link-sanctum',{destination:'other-shrine'});}
function sixteen(){const s=renewDomain(fifteen()),x=destination(s);fill(s);approveMission(s,'sanctum','link');act(s,x);return s;}
function sanctumUse(s,who=a){return s.targets.guest={...use,location:'hill',context:{...use.context,actorId:who},mysticismUse:{law:'my',site:'other-shrine',mode:'sanctum'}};}
function peer(s){s.actors.b.knowledge.push('shrine-fact','other-shrine-fact');registerMysticism(s,{mysticismEnroll:{b:{law:'my',talent:{group:'faith',disciplines:['mysticism'],profile:'F'}}}});act(s,petition('communion'),b);act(s,t('answer',{subject:b},'heaven'),g);act(s,t('commune'),b);act(s,t('consecrate'),b);for(let i=0;i<4;i++)act(s,t('prepare-rite',{amount:3}),b);s.actors.b.location='hill';return s;}
function concord(s,mode='concord',id=mode){const x=mission(s,id,mode);fill(s);approveMission(s,mode,id);act(s,t('offer-concord',{mission:id,partner:b}));return x;}
const respond=(id='concord',kind='accept-concord',location='hill')=>t(kind,{mission:id,partner:b},location);
function seventeen(){const s=peer(sixteen()),x=concord(s);act(s,respond(),b);act(s,x);return s;}
function theophany(){const s=seventeen(),x=concord(s,'theophany');act(s,respond('theophany'),b);return {s,x};}
test('complete eighteen-stage law opts in without changing total; earlier builders cannot be reapplied',()=>{const s=setup();assert.equal(mysticismView(s,a).mysticism.consecration.implementedThrough,18);assert.equal(mysticismTotal,18);assert.throws(()=>withTranscendentMysticism(s.mysticismLaws.my));});
test('concord requires independent remote peer, exact mission and prepaid partner charge',()=>{const s=peer(sixteen()),x=concord(s);assert.ok(plan(s,x).reason);assert.ok(plan(s,respond('concord','accept-concord','temple'),a).reason);const p=s.mysticism.b.charge;act(s,respond(),b);assert.equal(s.mysticism.b.charge,p-6);const c=m(s).charge,d=m(s).domain.remaining,r=act(s,x);assert.equal(r.modifier,12);assert.equal(r.partner,b);assert.equal(m(s).charge,c-16);assert.equal(m(s).domain.remaining,d-1);assert.equal(grade(s),17);assert.ok(plan(s,x).reason);});
test('partner must be at destination, sufficiently charged, and independently enrolled',()=>{const s=peer(sixteen());s.actors.b.location='temple';const x=mission(s,'concord','concord');fill(s);approveMission(s,'concord','concord');const o=t('offer-concord',{mission:'concord',partner:b});assert.ok(plan(s,o).reason);s.actors.b.location='hill';act(s,o);s.mysticism.b.charge=5;assert.ok(plan(s,respond(),b).reason);assert.ok(plan(s,x).reason);});
test('withdrawal, patron refusal and expired consent block performance without refunding prepaid charge',()=>{const s=peer(sixteen()),x=concord(s);act(s,respond(),b);const paid=s.mysticism.b.charge;act(s,respond('concord','withdraw-concord'),b);assert.ok(plan(s,x).reason);assert.equal(s.mysticism.b.charge,paid);act(s,t('offer-concord',{mission:'concord',partner:b}));act(s,respond(),b);act(s,answer('decline'),g);assert.ok(plan(s,x).reason);assert.equal(s.mysticism.b.charge,0);});
test('failed concord consumes source reserve, payment and consent without proof',()=>{const s=peer(sixteen()),x=concord(s);act(s,respond(),b);const d=m(s).domain.remaining;act(s,x,a,false);assert.equal(grade(s),16);assert.equal(m(s).charge,2);assert.equal(m(s).domain.remaining,d-1);assert.equal(m(s).concordOffer.status,'spent');assert.ok(plan(s,x).reason);});
test('theophany requires a separate live patron turn paid from existing mana; no divine rank or DP change',()=>{const {s,x}=theophany();assert.ok(plan(s,x).reason);assert.ok(plan(s,respond('theophany','seal-theophany','heaven'),'other').reason);const mana=s.actors.god.mana,dp=s.divinities.god.dp;act(s,respond('theophany','seal-theophany','heaven'),g);assert.equal(s.actors.god.mana,mana-4);assert.ok(plan(s,respond('theophany','seal-theophany','heaven'),g).reason);const d=m(s).domain.remaining,r=act(s,x);assert.equal(r.modifier,14);assert.equal(m(s).domain.remaining,d-2);assert.equal(grade(s),18);assert.equal(s.divinities.god.dp,dp);assert.equal(s.divinities.a,undefined);assert.equal(Object.keys(s.actors).length,5);});
test('failed theophany consumes all committed support without ascension or progression',()=>{const {s,x}=theophany();act(s,respond('theophany','seal-theophany','heaven'),g);const paid=plan(s,x),budget={action:paid.action,mysticism:paid};const ceiling=fundingCeiling(s,a,budget);assert.equal(ceiling.uses,1);assert.ok(ceiling.limitedBy.some(x=>x.resource==='sacred-mission-uses'));assert.ok(ceiling.limitedBy.some(x=>x.resource==='sacred-concord-uses'));const d=m(s).domain.remaining;act(s,x,a,false);assert.equal(fundingCeiling(s,a,budget).uses,0);assert.equal(grade(s),17);assert.equal(m(s).domain.remaining,d-2);assert.equal(m(s).charge,0);assert.equal(s.mysticism.b.charge,0);assert.equal(s.divinities.a,undefined);});
test('theophany requires two remaining domain uses and live remote peer at delivery',()=>{const {s,x}=theophany();act(s,respond('theophany','seal-theophany','heaven'),g);m(s).domain.remaining=1;assert.ok(plan(s,x).reason);m(s).domain.remaining=2;s.actors.b.location='temple';assert.ok(plan(s,x).reason);s.actors.b.location='hill';s.actors.b.living.health.hp=0;assert.ok(plan(s,x).reason);});
test('source generation, link revocation, consent expiry and patron death invalidate offers',()=>{const s=peer(sixteen()),x=concord(s);act(s,respond(),b);m(s).sanctum.revoked=true;assert.ok(plan(s,x).reason);m(s).sanctum.revoked=false;s.time=m(s).concordOffer.until;assert.ok(plan(s,x).reason);s.time--;m(s).domain.until++;assert.ok(plan(s,x).reason);m(s).domain.until--;s.actors.god.living.health.hp=0;assert.ok(plan(s,x).reason);});
test('private offers are visible only to partner, source and required patron; forged proofs rejected',()=>{const {s}=theophany();assert.equal(mysticismView(s,b).incomingConcords[0].source,a);assert.equal(mysticismView(s,g).incomingConcords[0].mode,'theophany');assert.equal(mysticismView(s,'other').incomingConcords,undefined);assert.equal(mysticismView(s,a).mysticism.concordOffer.status,'accepted');m(s).concord.mission='bogus';assert.throws(()=>validateMysticism(s),/invalid Mysticism actor/);});


test('current earned Divine Theophany conducts paid sacred contact and preserves finite linked-domain protection',async ctx=>{
 const {nativeOffense}=await import('./combat-offense.mjs');
 const {prepareInvestment}=await import('./combat-investment.mjs');
 const {protectSacredExposure,sacredProtectionCapacity}=await import('./mysticism-apex.mjs');
 const {intrinsicDurability,applyIntrinsicDurability}=await import('./native-durability.mjs');
 const s=setup('SS',true),rite18=(purpose,kind)=>{fill(s);approve(s,purpose);act(s,t(kind));};
 consecrate(s);rite18('benediction','benediction');fill(s);approve(s,'intercession',b);act(s,t('offer-intercession'));act(s,t('accept-intercession'),b);
 rite18('vessel','form-vessel');rite18('manifestation','manifest');const leg=mission(s);authorise(s);act(s,leg);rite18('sanctification','sanctify');
 const heal=healMission(s);fill(s);approveMission(s,'miracle','heal');offer(s);accept(s);act(s,heal);rite18('domain','establish-domain');
 const mandate=mission(s,'mandate','mandate');fill(s);approveMission(s,'mandate','mandate');act(s,mandate);
 s.actors.manager=structuredClone(s.actors.b);s.organisations={church:{roles:{steward:{permissions:['treasury']},guest:{permissions:[]}},members:{manager:{role:'steward'}}}};s.economy={balances:{church:100,a:0}};
 const service=healMission(s,'ministry','service');fill(s);approveMission(s,'ministry','service');offer(s,'service');accept(s,'service');act(s,t('approve-ministry',{mission:'service'}),'manager');act(s,service);
 const restoration=restoreMission(s);fill(s);approveMission(s,'restoration','restore');offerRestoration(s);acceptRestoration(s);act(s,restoration);rite18('incarnation','incarnate');
 const sovereign=mission(s,'sovereign','sovereign');fill(s);approveMission(s,'sovereignty','sovereign');act(s,sovereign);renewDomain(s);
 const link=destination(s);s.actors.b.knowledge.push('other-shrine-fact');fill(s);approveMission(s,'sanctum','link');act(s,link);
 s.actors.b.knowledge.push('shrine-fact');registerMysticism(s,{mysticismEnroll:{b:{law:'my',talent:{group:'faith',disciplines:['mysticism'],profile:'F'},focus:'vessel'}}});
 act(s,petition('communion'),b);act(s,t('answer',{subject:b},'heaven'),g);act(s,t('commune'),b);act(s,t('consecrate'),b);for(let j=0;j<4;j++)act(s,t('prepare-rite',{amount:3}),b);s.actors.b.location='hill';
 for(const mode of ['concord','theophany']){const x=concord(s,mode);act(s,respond(mode),b);if(mode==='theophany')act(s,respond(mode,'seal-theophany','heaven'),g);act(s,x);}
 assert.equal(grade(s),18);assert.equal(s.actors.a.living.health.maxHp,5760467);assert.equal(mysticismView(s,a).mysticism.charge.capacity,51840);
 // The linked shrine conducts a guest's actual paid source use, not a
 // guest-owned sanctuary or an unrelated patron's reserve.
 {
  const {domainContest,localAuthorities}=await import('./combat-domains.mjs');
  const branch=structuredClone(s),x=sanctumUse(branch,b);x.combat={kind:'strike',opponent:'other',damage:1,damageKind:'spiritual',scaling:'native'};
  assert.equal(plan(branch,x,b).source,a);
  assert.deepEqual(localAuthorities(branch,b,'hill',5,'spiritual'),[]);
  assert.equal(domainContest(branch,b,'other',x,5,{system:'mysticism'},true).adjustment,-3);
  const hidden=structuredClone(branch);hidden.actors.b.knowledge=hidden.actors.b.knowledge.filter(k=>k!=='other-shrine-fact');
  assert.equal(plan(hidden,hidden.targets.guest,b).reason,'mysticism-capability');
  assert.equal(domainContest(hidden,b,'other',x,5,{system:'mysticism'},true),null);
  const wrongPatron=structuredClone(branch);wrongPatron.mysticism.b.patron='other';
  assert.equal(plan(wrongPatron,wrongPatron.targets.guest,b).reason,'mysticism-capability');
  const revoked=structuredClone(branch);m(revoked).sanctum.revoked=true;
  assert.equal(plan(revoked,revoked.targets.guest,b).reason,'mysticism-capability');
  const dead=structuredClone(branch);dead.actors.god.living.health.hp=0;
  assert.equal(plan(dead,dead.targets.guest,b).reason,'mysticism-capability');
  const reserve=m(branch).domain.remaining,ownerCharge=m(branch).charge,guestCharge=branch.mysticism.b.charge;
  const native={...x};delete native.combat;branch.targets.guest=native;act(branch,native,b,false);
  assert.equal(m(branch).domain.remaining,reserve-1);
  assert.equal(m(branch).charge,ownerCharge);assert.equal(branch.mysticism.b.charge,guestCharge);
  assert.equal(branch.mysticism.b.domain,undefined);
 }

 const contact=(mode,investment=1)=>({...use,context:{...use.context,dc:1},mysticismUse:{...use.mysticismUse,mode},combat:{kind:'strike',opponent:b,damage:1,damageKind:'spiritual',scaling:'native',...(investment>1?{investment}:{})}});
 const full=state=>{while(m(state).charge<mysticismView(state,a).mysticism.charge.capacity)act(state,t('prepare-rite',{amount:3}));};
 const applyContact=(state,x,key,investment=1)=>{const q={actorId:a,targetId:key},p=prepareMysticism(state,q,x);assert.ok(!p.reason,JSON.stringify(p));const plans={mysticism:p};if(investment>1){assert.equal(prepareInvestment(state,q,x,plans).factor,investment);plans.investment=investment;}const damage=nativeOffense(state,a,x,plans).potentialDamage;const start=m(state).charge,uses=m(state).domain.remaining;state.time+=p.action.seconds;state.actors.a.mana-=p.action.cost;const receipt=applyMysticism(state,q,p,true);validateMysticism(state);assert.equal(start-m(state).charge,p.charge);return {damage,charge:p.charge,uses:uses-m(state).domain.remaining,receipt};};
 const domain=structuredClone(s);full(domain);domain.targets.hit=contact('domain',3);
 const scarce=structuredClone(domain);m(scarce).charge=1139;const quote=plan(scarce,scarce.targets.hit);assert.equal(prepareInvestment(scarce,{actorId:a},scarce.targets.hit,{mysticism:quote}).reason,'mysticism-charge');
 const ordinary=structuredClone(domain);ordinary.targets.hit=contact('domain');const first=applyContact(ordinary,ordinary.targets.hit,'hit');
 const strong=applyContact(domain,domain.targets.hit,'hit',3);
 assert.deepEqual([first.damage,first.charge,first.uses],[597241,380,1]);
 assert.deepEqual([strong.damage,strong.charge,strong.uses],[1764361,1140,3]);
 const utility={...contact('domain')};delete utility.combat;assert.equal(plan(domain,utility).charge,0);
 const exceptional=structuredClone(s);full(exceptional);const x=exceptional.targets.hit=contact('theophany');
 while(exceptional.mysticism.b.charge<6)act(exceptional,t('prepare-rite',{site:'other-shrine',amount:3},'hill'),b);
 assert.equal(plan(exceptional,x).reason,'mysticism-capability');
 approveMission(exceptional,'theophany','hit');act(exceptional,t('offer-concord',{mission:'hit',partner:b}));assert.equal(plan(exceptional,x).reason,'mysticism-capability');
 const peerBefore=exceptional.mysticism.b.charge;act(exceptional,respond('hit'),b);assert.equal(exceptional.mysticism.b.charge,peerBefore-6);assert.equal(plan(exceptional,x).reason,'mysticism-capability');
 const patronBefore=exceptional.actors.god.mana;act(exceptional,respond('hit','seal-theophany','heaven'),g);assert.equal(exceptional.actors.god.mana,patronBefore-4);
 const sealed=applyContact(exceptional,x,'hit');assert.deepEqual([sealed.damage,sealed.charge,sealed.uses],[2084161,684,2]);assert.equal(plan(exceptional,x).reason,'mysticism-capability');assert.equal(exceptional.divinities.god.dp,7);
 const ward=structuredClone(s),scene={location:'temple',combatImpact:true},incoming=damage=>({onSuccess:{damage,damageKind:'spiritual'}}),uses=m(ward).domain.remaining,charge=m(ward).charge;
 assert.equal(sacredProtectionCapacity(ward,a,'spiritual'),1212000);
 const weak=protectSacredExposure(ward,a,scene,incoming(1),true);assert.equal(weak.report,undefined);assert.equal(m(ward).domain.remaining,uses);
 const defended=protectSacredExposure(ward,a,scene,incoming(2000000),true);assert.equal(defended.report.absorbed,1212000);assert.equal(m(ward).domain.remaining,uses-1);assert.equal(m(ward).charge,charge);
 assert.equal(applyIntrinsicDurability(ward,a,scene,defended.plan,true).plan.onSuccess.damage,2000000-1212000-intrinsicDurability(ward,a).spiritual);
 const revoked=structuredClone(s);m(revoked).sanctum.revoked=true;assert.equal(sacredProtectionCapacity(revoked,a,'spiritual'),12000);
 const committed=structuredClone(s);assert.equal(protectSacredExposure(committed,a,{...scene,committedContactSacredUses:m(committed).domain.remaining},incoming(2000000),true).report,undefined);
 validateMysticism(ward);ctx.diagnostic(JSON.stringify({ordinary:first.damage,concentrated:strong.damage,theophany:sealed.damage,ward:defended.report.absorbed}));
 // Test sustained *capacity*, not a duel winner. No free use is added to
 // the existing domain when the final consecration is earned.
 assert.equal(m(s).domain.remaining,7);
 const sustained=structuredClone(s);full(sustained);
 assert.equal(m(sustained).domain.remaining,7);
 act(sustained,t('revoke-domain',{subject:a},'heaven'),g);
 if(m(sustained).manifestation.remaining>0&&m(sustained).manifestation.until>sustained.time)act(sustained,t('dismiss-manifestation'));
 for(const [purpose,kind] of [['manifestation','manifest'],['sanctification','sanctify']]){approve(sustained,purpose);act(sustained,t(kind));}
 const establish=t('establish-domain');
 assert.ok(plan(sustained,establish).reason);
 approve(sustained,'domain');
 const underfunded=structuredClone(sustained);m(underfunded).charge=1823;
 assert.equal(plan(underfunded,establish).reason,'mysticism-charge');
 const formationCharge=m(sustained).charge;
 act(sustained,establish);assert.equal(formationCharge-m(sustained).charge,1824);
 assert.equal(m(sustained).domain.remaining,36);
 assert.notEqual(m(sustained).sanctum.domainUntil,m(sustained).domain.until);
 assert.ok(plan(sustained,establish).reason);
 approveMission(sustained,'sanctum','link');act(sustained,sustained.targets.link);
 assert.equal(m(sustained).domain.remaining,35);
 assert.equal(sacredProtectionCapacity(sustained,a,'spiritual'),1212000);
 const {liveApexSetup,apexReady,renewWorld,step:arcStep,fill:arcFill}=await import('./arcane-test-fixture.mjs');
 let mage=renewWorld(arcFill(apexReady(20,liveApexSetup())));mage=arcFill(arcStep(arcStep(mage,'unity'),'circle-20'));
 sustained.actors.c={...structuredClone(mage.actors.a),location:'temple'};
 const begin=sustained.time,chargeBefore=m(sustained).charge;
 for(let j=0;j<8;j++){
  const id='sustained-hit-'+j,attack=sustained.targets[id]=contact('domain',3);attack.combat.opponent='c';
  const release=applyContact(sustained,attack,id,3);
  assert.deepEqual([release.damage,release.charge,release.uses],[1764361,1140,3]);
  const interception=protectSacredExposure(sustained,a,scene,incoming(2000000),true);
  assert.equal(interception.report.absorbed,1212000);
  sustained.time+=5;validateMysticism(sustained);
  assert.equal(m(sustained).domain.remaining,35-4*(j+1));
 }
 assert.equal(sustained.time-begin,80);
 assert.equal(chargeBefore-m(sustained).charge,9120);
 assert.equal(m(sustained).domain.remaining,3);
 // A controlled wound on the independently earned patient exercises
 // repeated paid ministry. Keep consent, treasury and injury ownership.
 const patient=sustained.actors.c.living.health;patient.hp=patient.maxHp-2000000;
 const service2=sustained.targets.sustainedHeal=t('perform-miracle',{subject:a,patient:'c',purpose:'ministry',organisation:'church',fee:15});
 const injuryBefore=structuredClone(patient.injuries),woundedHp=patient.hp;
 assert.ok(plan(sustained,service2).reason);
 approveMission(sustained,'ministry','sustainedHeal');
 act(sustained,t('offer-miracle',{mission:'sustainedHeal'}));
 assert.ok(plan(sustained,service2).reason);
 act(sustained,t('accept-miracle',{mission:'sustainedHeal'}),'c');
 assert.ok(plan(sustained,service2).reason);
 act(sustained,t('approve-ministry',{mission:'sustainedHeal'}),'manager');
 const poor=structuredClone(sustained);m(poor).charge=607;
 assert.equal(plan(poor,poor.targets.sustainedHeal).reason,'mysticism-charge');
 const prior=m(sustained).charge,treasury=sustained.economy.balances.church,wage=sustained.economy.balances.a;
 const healed=act(sustained,service2);
 assert.equal(healed.hpRestored,1094400);assert.equal(patient.hp-woundedHp,1094400);
 assert.equal(prior-m(sustained).charge,608);assert.equal(m(sustained).domain.remaining,2);
 assert.equal(sustained.economy.balances.church,treasury-15);assert.equal(sustained.economy.balances.a,wage+15);
 assert.deepEqual(patient.injuries,injuryBefore);assert.ok(plan(sustained,service2).reason);
 validateMysticism(sustained);
 ctx.diagnostic('Mature sacred grant capacity '+JSON.stringify({initialUses:36,pairedContacts:8,elapsed:80,chargeSpent:9120,healed:healed.hpRestored}));
});

test('earned Seraphic and Sanctuary Crown evolutions conduct distinct sacred manifestations without duplicating patron permissions',async()=>{
 const {mysticismHeritage}=await import('./mysticism-identity.mjs');
 const {sacredIncarnationAuthority,sacredSanctumConduction,sacredProtectionCapacity,sacredContactAuthority}=await import('./mysticism-apex.mjs');
 const {domainContest,localAuthorities}=await import('./combat-domains.mjs');
 const s=setup('SS',true),heritage=mysticismHeritage(),wings='seraphic-incarnation-bloodline',crown='crown-of-the-boundless-sanctuary';
 s.inheritanceCatalog=heritage.inheritanceCatalog;s.supremeInheritances=heritage.supremeInheritances;
 for(const id of [wings,crown])s.actors.a.living.development.constitutions.push({id,nativeLaw:'mysticism-v1',origin:'inherited',lineage:id,expression:'dormant'});
 validateMysticism(s);
 const rite18=(purpose,kind)=>{fill(s);approve(s,purpose);act(s,t(kind));};
 const evolution=(kind,subject,stage)=>({location:'temple',progress:0,mysticism:{law:'my',kind,seconds:3,dc:1,subject,...(stage?{stage}:{})}});
 consecrate(s);rite18('benediction','benediction');fill(s);approve(s,'intercession',b);act(s,t('offer-intercession'));act(s,t('accept-intercession'),b);
 rite18('vessel','form-vessel');rite18('manifestation','manifest');const leg=mission(s);authorise(s);act(s,leg);rite18('sanctification','sanctify');
 const heal=healMission(s);fill(s);approveMission(s,'miracle','heal');offer(s);accept(s);act(s,heal);rite18('domain','establish-domain');
 const mandate=mission(s,'mandate','mandate');fill(s);approveMission(s,'mandate','mandate');act(s,mandate);
 s.actors.manager=structuredClone(s.actors.b);s.organisations={church:{roles:{steward:{permissions:['treasury']},guest:{permissions:[]}},members:{manager:{role:'steward'}}}};s.economy={balances:{church:100,a:0}};
 const service=healMission(s,'ministry','service');fill(s);approveMission(s,'ministry','service');offer(s,'service');accept(s,'service');act(s,t('approve-ministry',{mission:'service'}),'manager');act(s,service);
 const restoration=restoreMission(s);fill(s);approveMission(s,'restoration','restore');offerRestoration(s);acceptRestoration(s);act(s,restoration);rite18('incarnation','incarnate');
 assert.equal(grade(s),14);
 const remote=state=>{const n=structuredClone(state);n.actors.a.location='hill';return n;};
 assert.equal(sacredIncarnationAuthority(remote(s),a,site,2),3);
 assert.deepEqual(localAuthorities(remote(s),a,'hill',2,'spiritual'),[]);
 fill(s);act(s,evolution('awaken-mysticism-trait',wings));act(s,evolution('evolve-mysticism-trait',wings,1));
 assert.equal(sacredIncarnationAuthority(remote(s),a,site,2),4);
 assert.deepEqual(localAuthorities(remote(s),a,'hill',2,'spiritual'),[]);
 fill(s);act(s,evolution('evolve-mysticism-trait',wings,2));
 const carried=remote(s),x={...use,location:'hill',mysticismUse:{law:'my',site,mode:'incarnation',focus:2},combat:{damageKind:'spiritual'}};
 assert.equal(plan(carried,x).reason,undefined);
 assert.equal(sacredIncarnationAuthority(carried,a,site,2),5);
 assert.equal(domainContest(carried,a,b,x,2,{system:'mysticism'},true).adjustment,-5);
 assert.deepEqual(localAuthorities(carried,a,'hill',2,'spiritual'),[{system:'mysticism',form:'carried-sacred-incarnation',strength:5}]);
 assert.equal(sacredProtectionCapacity(carried,a,'spiritual'),0);
 assert.deepEqual(localAuthorities(carried,a,'hill',2,'kinetic'),[]);
 const spent=structuredClone(carried);m(spent).incarnation.remaining=0;assert.deepEqual(localAuthorities(spent,a,'hill',2,'spiritual'),[]);
 const dead=structuredClone(carried);dead.actors.god.living.health.hp=0;assert.deepEqual(localAuthorities(dead,a,'hill',2,'spiritual'),[]);
 const sovereign=mission(s,'sovereign','sovereign');fill(s);approveMission(s,'sovereignty','sovereign');act(s,sovereign);renewDomain(s);
 const link=destination(s);fill(s);approveMission(s,'sanctum','link');act(s,link);assert.equal(grade(s),16);
 const linked=remote(s);assert.equal(sacredSanctumConduction(linked,a,'other-shrine',2),3);
 fill(s);act(s,evolution('awaken-mysticism-trait',crown));act(s,evolution('evolve-mysticism-trait',crown,1));
 assert.equal(sacredSanctumConduction(remote(s),a,'other-shrine',2),4);
 fill(s);act(s,evolution('evolve-mysticism-trait',crown,2));
 const final=remote(s),before=JSON.stringify(final);
 const contact={...use,location:'hill',mysticismUse:{law:'my',site:'other-shrine',mode:'sanctum'},combat:{damageKind:'spiritual'}};
 assert.equal(sacredSanctumConduction(final,a,'other-shrine',2),5);
 assert.equal(domainContest(final,a,b,contact,2,{system:'mysticism'},true).adjustment,-5);
 assert.equal(JSON.stringify(final),before);
 assert.equal(sacredSanctumConduction(final,a,site,2),0);
 assert.equal(grade(s),16);validateMysticism(s);
 // A genuine junior guest can conduct the evolved Crown's linked site,
 // but cannot appropriate its reserve, multiply uses or carry the field.
 const guests=structuredClone(final);guests.actors.b.location='temple';guests.actors.b.knowledge.push('shrine-fact','other-shrine-fact');
 registerMysticism(guests,{mysticismEnroll:{b:{law:'my',talent:{group:'faith',disciplines:['mysticism'],profile:'F'},focus:'vessel'}}});
 act(guests,petition('communion'),b);act(guests,t('answer',{subject:b},'heaven'),g);act(guests,t('commune'),b);act(guests,t('consecrate'),b);
 guests.actors.b.location='hill';
 const borrowed=guests.targets.guestContact={...structuredClone(contact),context:{...contact.context,actorId:b}};
 const p=plan(guests,borrowed,b);assert.equal(p.reason,undefined);assert.equal(p.source,a);
 assert.deepEqual(sacredContactAuthority(guests,b,borrowed.mysticismUse,2,p),{source:a,form:'linked-sacred-sanctum',strength:5});
 assert.equal(domainContest(guests,b,'other',borrowed,2,{system:'mysticism'},true,{mysticism:p}).adjustment,-5);
 assert.deepEqual(localAuthorities(guests,b,'hill',2,'spiritual'),[]);
 assert.equal(sacredContactAuthority(guests,b,borrowed.mysticismUse,2,{...p,source:b}),null);
 assert.equal(sacredContactAuthority(guests,b,borrowed.mysticismUse,2,{...p,combatUses:2}),null);
 const injured=structuredClone(guests);injured.actors.a.living.health.injuries.push({id:'vessel-wound',site:'sacred-vessel'});
 assert.equal(sacredContactAuthority(injured,b,borrowed.mysticismUse,2,p).strength,4);
 const donor=structuredClone(m(guests)),recipient=structuredClone(guests.mysticism.b);
 act(guests,borrowed,b,false);assert.equal(m(guests).domain.remaining,donor.domain.remaining-1);assert.equal(m(guests).charge,donor.charge);assert.deepEqual(guests.mysticism.b,recipient);
 const wrong={...contact,mysticismUse:{...contact.mysticismUse,mode:'manifestation'}};
 assert.equal(domainContest(final,a,b,wrong,2,{system:'mysticism'},true),null);
 const primary=structuredClone(final);primary.actors.b.location='temple';primary.actors.a.location='temple';
 const direct={...contact,location:'temple',mysticismUse:{law:'my',site,mode:'domain'}};
 assert.equal(sacredContactAuthority(primary,a,direct.mysticismUse,2,plan(primary,direct)).form,'sacred-domain');
 validateMysticism(guests);
});
