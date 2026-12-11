import {test} from 'node:test';
import assert from 'node:assert/strict';
import {candidateGodhoodLaw,withMiddleGodhood,withAdvancedGodhood,withApexGodhood,divineRanks,divineReferenceDEU,firmamentCounts,firmamentPositions,registerGodhood,validateGodhood,validateGodhoodTarget,prepareGodhood,applyGodhood,godhoodView} from './godhood.mjs';
const a='god',b='custodian',c='rival';
import {growEmbodiedHealth,growEndurance} from './physical-health.mjs';
function setup(profile='SS',clustered=false,current=false){const actor=(knowledge=[])=>({location:'realm',mana:1000,knowledge,living:{health:{hp:100,maxHp:100,injuries:[],...(current?{stamina:100,maxStamina:100}:{})}}});const s={...(current?{embodiedAscension:true}:{}),time:0,rng:1234,actors:{god:actor(['spring-fact','domain-fact']),rival:actor(['spring-fact','domain-fact']),custodian:actor(['domain-fact']),other:actor()},divinities:{god:{dp:75},rival:{dp:20}},targets:{},world:{facts:{'spring-fact':{kind:'fact',entityId:'spring'},'domain-fact':{kind:'fact',entityId:'hearth'}}}};registerGodhood(s,{divineFirmamentLaws:{firm:{...withGodhoodRefinement(withGodhoodIdentity(withApexGodhood(withAdvancedGodhood(withMiddleGodhood(candidateGodhoodLaw()))))),...(clustered?{groupedAptitude:true}:{})}},divineFirmamentEnroll:{god:{law:'firm',talent:{group:'divine',disciplines:['godhood'],profile},focus:'construction'},rival:{law:'firm',talent:{group:'divine',disciplines:['godhood'],profile:'F'},focus:'essence'}},divineEssenceSources:{spring:{law:'firm',location:'realm',fact:'spring-fact',capacity:100000000000000}},divineDomains:{hearth:{law:'firm',location:'realm',fact:'domain-fact',concept:'hearth',custodian:b}}});validateGodhood(s);return s;}
const t=(kind,extra={},location='realm')=>({location,progress:0,godhood:{law:'firm',kind,seconds:3,dc:12,...extra}});
const gather=(amount=10000000000)=>t('draw-essence',{subject:'spring',amount}),open=subject=>t('open-position',{subject}),petition=t('petition-domain',{subject:'hearth'}),accept=(claimant=a,kind='acknowledge-domain')=>t(kind,{subject:'hearth',claimant}),anchor=t('anchor-existence',{subject:'hearth'});
const use=(actorId=a,mode='domain')=>({location:'realm',progress:0,context:{actorId,description:'Demonstrate a bounded hearth capability',dc:12,seconds:5,cost:2,uses:1,requiresKnowledge:['domain-fact'],successFacts:[]},godhoodUse:{law:'firm',domain:'hearth',mode}});
const m=(s,who=a)=>s.divineFirmaments[who],r=(s,who=a)=>m(s,who).proofs.length,stock=s=>s.divineEssenceSources.spring.remaining,plan=(s,x,who=a)=>prepareGodhood(s,{actorId:who,targetId:Object.keys(s.targets).find(k=>s.targets[k]===x)},x);
function act(s,x,who=a,success=true){validateGodhoodTarget(s,x);const p=plan(s,x,who);assert.equal(p.reason,undefined,JSON.stringify({p,x,who}));assert.ok(s.actors[who].mana>=p.action.cost);const before=s.embodiedAscension?structuredClone(s):null;s.actors[who].mana-=p.action.cost;s.time+=p.action.seconds;const result=applyGodhood(s,{actorId:who,targetId:Object.keys(s.targets).find(k=>s.targets[k]===x)},p,success);if(before){growEmbodiedHealth(before,s,who);growEndurance(before,s,who);}validateGodhood(s);return result;}
function fill(s,who=a){const cap=godhoodView(s,who).godhood.essence.capacity;while(m(s,who).deu<cap)act(s,gather(),who);}
const one=['axis-identity','axis-essence','channel-1','channel-2','node-1','node-2','essence-1'],two=['axis-domain','facet-1','channel-3','node-3'],three=['axis-anchoring','channel-4','node-4','interface-1','anchor-1'];
function spark(s=setup(),who=a){fill(s,who);act(s,t('ignite-spark'),who);return s;}
function nascent(s=setup(),who=a){spark(s,who);for(const k of one)act(s,open(k),who);act(s,t('stabilize-circulation'),who);fill(s,who);return s;}
function acknowledged(s=setup(),who=a){nascent(s,who);for(const k of two)act(s,open(k),who);act(s,petition,who);act(s,accept(who),b);return s;}
function lesser(s=setup(),who=a){acknowledged(s,who);act(s,use(who),who);fill(s,who);return s;}
function established(s=setup()){lesser(s);for(const k of three)act(s,open(k));act(s,anchor);return s;}
import {middlePositions} from './godhood-middle.mjs';
const steps=(s,n,who=a)=>{for(const [k,v] of Object.entries(middlePositions))if(v[0]===n)act(s,open(k),who);};
const op=(kind,key='hearth',extra={})=>t(kind,{subject:key,...extra});
const context=(s,mode,who=a,key='hearth',extra={})=>s.targets[mode+'-'+who]={...use(who,mode),godhoodUse:{law:'firm',domain:key,mode,...extra}};
function fourth(s=setup(),who=a,key='hearth'){nascent(s,who);for(const k of two)act(s,open(k),who);act(s,op('petition-domain',key),who);act(s,op('acknowledge-domain',key,{claimant:who}),b);act(s,{...use(who),godhoodUse:{law:'firm',domain:key,mode:'domain'}},who);fill(s,who);for(const k of three)act(s,open(k),who);act(s,op('anchor-existence',key),who);return s;}
function fifth(s=setup(),who=a,key='hearth'){fourth(s,who,key);fill(s,who);steps(s,4,who);act(s,op('form-reservoir',key),who);act(s,op('deposit-domain',key,{amount:100000}),who);act(s,op('withdraw-domain',key,{amount:20000}),who);return s;}
function sixth(s=setup(),who=a,key='hearth'){fifth(s,who,key);fill(s,who);steps(s,5,who);act(s,context(s,'authority',who,key),who);return s;}
function seventh(s=setup(),who=a,key='hearth'){sixth(s,who,key);fill(s,who);steps(s,6,who);act(s,op('manifest-authority',key),who);return s;}
function rivals(clustered=false,current=false){const s=setup('SS',clustered,current);s.world.facts['rival-fact']={kind:'fact',entityId:'rival-hearth'};for(const who of [a,b,c])s.actors[who].knowledge.push('rival-fact');registerGodhood(s,{divineDomains:{'rival-hearth':{law:'firm',location:'realm',fact:'rival-fact',concept:'hearth',custodian:b}}});seventh(s,a);steps(s,7);act(s,op('dismiss-authority'));seventh(s,c,'rival-hearth');act(s,op('manifest-authority'));return s;}
function delegated(s=seventh()){s.actors.other.knowledge.push('domain-fact');const x=context(s,'delegated','other','hearth',{source:a});act(s,op('offer-delegation','hearth',{mission:'delegated-other'}));return {s,x};}
const acceptGrant=op('accept-delegation','hearth',{mission:'delegated-other'}),declineGrant=op('decline-delegation','hearth',{mission:'delegated-other'});
import {advancedPositions} from './godhood-advanced.mjs';
const advancedSteps=(s,n)=>{for(const [k,v] of Object.entries(advancedPositions))if(v[0]===n)act(s,open(k),a);};
const at=(kind,extra={})=>t(kind,{subject:'outpost',...extra},'hill');
const feat=(s,mode,who=a,extra={})=>s.targets[mode+'-'+who]={...use(who,mode),location:'hill',godhoodUse:{law:'firm',domain:'outpost',mode,...extra},context:{...use(who,mode).context,requiresKnowledge:['outpost-fact']}};
function eighth(clustered=false,current=false){const s=rivals(clustered,current);act(s,s.targets.contest=op('oppose-manifestation','hearth',{rival:c}));return s;}
function outpost(s=eighth()){s.world.facts['outpost-fact']={kind:'fact',entityId:'outpost'};for(const who of [a,b,c,'other'])s.actors[who].knowledge.push('outpost-fact');registerGodhood(s,{divineDomains:{outpost:{law:'firm',location:'hill',fact:'outpost-fact',concept:'hearth',custodian:b}}});fill(s);advancedSteps(s,8);s.actors.god.location='hill';s.actors.custodian.location='hill';return s;}
function acknowledgedOutpost(s=outpost()){act(s,at('petition-jurisdiction'));act(s,at('acknowledge-jurisdiction',{claimant:a}),b);return s;}
function ninth(s=acknowledgedOutpost()){act(s,feat(s,'jurisdiction'));s.actors.god.location='realm';fill(s);advancedSteps(s,9);s.actors.god.location='hill';return s;}
function network(s=ninth()){act(s,at('form-network'));act(s,at('deposit-network',{amount:2000000}));return s;}
function tenth(s=network()){act(s,at('route-essence',{amount:100000}));s.actors.god.location='realm';fill(s);advancedSteps(s,10);s.actors.god.location='hill';return s;}
function eleventh(s=tenth()){act(s,at('found-kingdom'));return s;}
function twelfth(s=eleventh()){s.actors.god.location='realm';fill(s);advancedSteps(s,11);s.actors.god.location='hill';act(s,feat(s,'personal-law'));return s;}
function guest(s=eleventh()){s.actors.other.location='hill';const x=feat(s,'kingdom','other',{source:a});act(s,at('grant-kingdom',{mission:'kingdom-other'}));return {s,x};}
import {apexPositions,apexGroups} from './godhood-apex.mjs';
const batch=(group,amount)=>t('open-constellation',{subject:group,amount},'hill');
function stage(s,n){for(const g of apexGroups){const keys=Object.entries(apexPositions).filter(([k,v])=>k.startsWith(g+'-')&&v[0]===n&&!m(s).open.includes(k));for(let i=0;i<keys.length;i+=64)act(s,batch(g,Math.min(64,keys.length-i)));}if(n===15)act(s,{...open('sovereignty'),location:'hill'});return s;}
function topup(s){s.actors.god.location='realm';fill(s);s.actors.god.location='hill';return s;}
const cache={};function cached(key,fn){if(!cache[key])cache[key]=fn();return structuredClone(cache[key]);}
function twelve(current=false){return cached('twelve-'+current,()=>{const s=current?twelfth(eleventh(tenth(network(ninth(acknowledgedOutpost(outpost(eighth(false,true)))))))):twelfth();s.world.facts['hill-spring-fact']={kind:'fact',entityId:'hill-spring'};s.actors.god.knowledge.push('hill-spring-fact');registerGodhood(s,{divineEssenceSources:{'hill-spring':{law:'firm',location:'hill',fact:'hill-spring-fact',capacity:100000000000000}}});topup(s);return s;});}
function continuity(current=false){return cached('continuity-'+current,()=>{const s=stage(twelve(current),12);act(s,at('bind-continuity'));act(s,at('deposit-continuity',{amount:50000000}));return s;});}
function thirteen(current=false){return cached('thirteen-'+current,()=>{const s=continuity(current);s.actors.god.living.health.hp=current?s.actors.god.living.health.maxHp-50:50;act(s,at('restore-continuity'));topup(s);stage(s,13);return s;});}
const springRestore=(s)=>s.targets.restore=at('restore-essence-source',{source:'hill-spring',amount:1000000});
function drawHill(s){act(s,t('draw-essence',{subject:'hill-spring',amount:2000000},'hill'));return s;}
function fourteen(current=false){return cached('fourteen-'+current,()=>{const s=drawHill(thirteen(current));act(s,springRestore(s));topup(s);stage(s,14);return s;});}
const terms={recipient:c,destination:'rival-hearth',amount:100000},offerAccord=at('offer-accord',terms),respondAccord=(kind='accept-accord')=>op(kind,'rival-hearth',{source:a});
function offered(current=false){const s=fourteen(current);act(s,offerAccord);return s;}
function accepted(current=false){const s=offered(current);act(s,respondAccord(),c);return s;}
function fifteen(current=false){return cached('fifteen-'+current,()=>{const s=accepted(current);act(s,s.targets.deliver=at('deliver-accord',terms));topup(s);stage(s,15);return s;});}
const final=(s)=>s.targets.integrate=at('integrate-sovereignty',{primary:'spring',satellite:'hill-spring',amount:1000000});
function fundedFinal(current=false){const s=fifteen(current);drawHill(s);return s;}

import {withGodhoodRefinement,withGodhoodIdentity} from './godhood.mjs';
test('refined IX–X routes actual essence between enlarged native stores without creating DEU',()=>{
 const s=ninth();act(s,at('form-network'));const m0=m(s).deu;
 act(s,at('deposit-network',{amount:6000000}));assert.equal(m(s).network.balance,6000000);assert.equal(m(s).deu,m0-6000000);assert.ok(plan(s,at('deposit-network',{amount:1})).reason);
 const p=m(s).deu;act(s,at('route-essence',{amount:500000}));assert.equal(m(s).reservoir.balance,580000);assert.equal(m(s).network.balance,5500000);assert.equal(m(s).deu,p);assert.equal(r(s),10);assert.ok(plan(s,at('route-essence',{amount:20001})).reason);
});
test('refined XIII–XVI preserves continuity, finite sources, exact accord and supreme evidence',()=>{
 const s=fundedFinal();assert.equal(r(s),15);assert.equal(m(s).reciprocity.recipient,c);assert.equal(m(s).accord.status,'spent');assert.equal(m(s).continuity.balance,40000000);assert.equal(s.actors.god.living.health.hp,90);
 const before=m(s).deu,stock1=stock(s),stock2=s.divineEssenceSources['hill-spring'].remaining,b1=m(s).reservoir.balance,b2=m(s).network.balance,dp=s.divinities.god.dp;
 act(s,final(s));assert.equal(r(s),16);assert.equal(m(s).open.length,1179);assert.equal(m(s).deu,before-52000000);assert.equal(stock(s),stock1+1000000);assert.equal(s.divineEssenceSources['hill-spring'].remaining,stock2+1000000);assert.equal(m(s).reservoir.balance,b1-100000);assert.equal(m(s).network.balance,b2-1000000);assert.equal(s.divinities.god.dp,dp);assert.equal(godhoodView(s,a).godhood.essence.capacity,22500000000000);validateGodhood(JSON.parse(JSON.stringify(s)));
});

import {withGodhoodProgressionDifficulty} from './godhood.mjs';
import {divineOpeningCost} from './godhood-identity.mjs';
test('high sequential constellation construction debits the same ranked investment as a single opening',()=>{
 // Existing earned rank-XII fixture. Install the candidate law only in this
 // isolated test and initialize completed alignment to isolate construction.
 const s=twelve(),standard=s.divineFirmamentLaws.firm;
 const high=withGodhoodProgressionDifficulty(standard,'high');
 // This fixture predates the prospective correlated aptitude law. Preserve
 // its already enrolled profiles; only test the construction investment.
 delete high.groupedAptitude;
 s.divineFirmamentLaws.firm=high;
 for(const x of Object.values(s.divineFirmaments))if(x.law==='firm')x.alignment=high.alignmentRequirements.slice(0,x.proofs.length);
 validateGodhood(s);
 const key=Object.keys(apexPositions).find(k=>k.startsWith('facet-')&&apexPositions[k][0]===12&&!m(s).open.includes(k));
 assert.ok(key);
 const x=batch('facet',1),p=plan(s,x),single=plan(s,{...open(key),location:'hill'});
 assert.equal(p.reason,undefined);assert.equal(single.reason,undefined);
 assert.deepEqual(p.positions,[key]);assert.equal(p.deu,single.deu);
 assert.equal(p.deu,divineOpeningCost(s,a,m(s),5*apexPositions[key][1]));
 const reserve=m(s).deu;act(s,x);
 assert.equal(m(s).deu,reserve-p.deu);assert.ok(m(s).open.includes(key));assert.equal(r(s),12);
});

test('recognised satellite domain provides alignment environment only at its actual location',()=>{
 const s=ninth(acknowledgedOutpost(outpost(eighth(true)))),l=withGodhoodProgressionDifficulty(s.divineFirmamentLaws.firm,'high');
 s.divineFirmamentLaws.firm=l;
 for(const x of Object.values(s.divineFirmaments))x.alignment=l.alignmentRequirements.slice(0,x.proofs.length);
 validateGodhood(s);
 const x=t('refine-firmament',{amount:6,seconds:30},'hill'),p=plan(s,x);
 assert.equal(p.reason,undefined);assert.deepEqual(p.trainingEnvironment,{kind:'claimed-domain',factor:3});
 const elsewhere=structuredClone(s);elsewhere.actors[a].location='far';const ordinary=plan(elsewhere,{...x,location:'far'});
 assert.equal(ordinary.reason,undefined);assert.equal(p.gain,3*ordinary.gain);assert.equal(p.deu,ordinary.deu);
 const reserve=m(s).deu;act(s,x);assert.equal(m(s).deu,reserve-p.deu);assert.equal(m(s).alignment[9],p.gain);assert.equal(r(s),9);
});

import {firmamentBatchLimit,godhoodAscension} from './godhood-refinement.mjs';
import {firmamentTrainingOptions} from './godhood.mjs';
test('earned anchored Firmament gives low potential independent axis construction with exact cost',()=>{
 const s=fifth(setup('F',true)),l=s.divineFirmamentLaws.firm,x=m(s);
 // Existing earned fifth rank; the two independent next axes share
 // no new dependency. No inherited aptitude or rank is injected.
 assert.equal(firmamentBatchLimit(s,a,l,x),3);
 const option=firmamentTrainingOptions(s,a).find(o=>o.target.godhood.kind==='open-firmament-batch'&&o.target.godhood.positions.includes('axis-jurisdiction')&&o.target.godhood.positions.includes('axis-connection'));
 assert.ok(option);const p=plan(s,option.target),before=x.deu;
 assert.equal(p.deu,plan(s,open('axis-jurisdiction')).deu+plan(s,open('axis-connection')).deu);
 act(s,option.target);assert.equal(x.deu,before-p.deu);assert.equal(r(s),5);assert.ok(option.target.godhood.positions.every(k=>x.open.includes(k)));validateGodhood(s);
});
test('high-law alignment reuses earned circulation while retaining its ordinary paid preparation and geometric benchmark',()=>{
 const s=ninth(acknowledgedOutpost(outpost(eighth(true)))),l=withGodhoodProgressionDifficulty(s.divineFirmamentLaws.firm,'high');
 s.divineFirmamentLaws.firm=l;
 for(const x of Object.values(s.divineFirmaments))x.alignment=l.alignmentRequirements.slice(0,x.proofs.length);
 s.embodiedAscension=true;
 validateGodhood(s);
 const x=t('refine-firmament',{amount:6,seconds:30},'hill'),p=plan(s,x);
 const old=structuredClone(s);delete old.embodiedAscension;
 const baseline=plan(old,x),factor=Math.floor(Math.sqrt(godhoodAscension(s,l,m(s))));
 assert.ok(factor>1);assert.equal(p.gain,baseline.gain*factor);assert.equal(p.deu,baseline.deu);assert.equal(p.action.seconds,baseline.action.seconds);
 const before=m(s).deu;act(s,x);assert.equal(m(s).deu,before-p.deu);assert.equal(m(s).alignment[9],p.gain);assert.equal(r(s),9);
});


test('earned sovereign firmament funds local authority without transferring territorial investment directly into contact',async ctx=>{
 const {nativeOffense}=await import('./combat-offense.mjs');
 const {prepareInvestment}=await import('./combat-investment.mjs');
 const {intrinsicDurability,applyIntrinsicDurability}=await import('./native-durability.mjs');
 const {divineProtectionCapacity,protectDivineManifestation}=await import('./godhood-middle.mjs');
 const s=fundedFinal(true);act(s,final(s));assert.equal(r(s),16);assert.equal(m(s).open.length,1179);
 assert.equal(s.actors.god.living.health.maxHp,65535300);
 const build=(state,mode,investment=1)=>{
  const loc=mode==='personal-law'?'hill':'realm',domain=loc==='hill'?'outpost':'hearth';state.actors.god.location=loc;
  return state.targets.contact={...use(a,mode),location:loc,context:{...use(a,mode).context,dc:1,requiresKnowledge:[loc==='hill'?'outpost-fact':'domain-fact']},godhoodUse:{law:'firm',domain,mode},combat:{kind:'strike',opponent:'other',damage:1,damageKind:'magical',scaling:'native',...(investment>1?{investment}:{})}};
 };
 const quote=(state,mode,investment=1)=>{const x=build(state,mode,investment),q={actorId:a,targetId:'contact'},p=prepareGodhood(state,q,x);assert.ok(!p.reason,JSON.stringify(p));const plans={godhood:p};if(investment>1){const z=prepareInvestment(state,q,x,plans);assert.equal(z.factor,investment,JSON.stringify(z));plans.investment=investment;}return {p,q,x,output:nativeOffense(state,a,x,plans).potentialDamage};};
 const release=(state,mode,investment=1)=>{const {p,q,output}=quote(state,mode,investment),before=m(state).deu,network=m(state).network.balance;state.time+=p.action.seconds;state.actors.god.mana-=p.action.cost;applyGodhood(state,q,p,true);validateGodhood(state);assert.equal(before-m(state).deu,p.deu);if(p.reserveSpent)assert.equal(network-m(state).network.balance,p.reserveSpent);return {p,output};};
 const domain=release(structuredClone(s),'domain',3),authority=release(structuredClone(s),'authority',3),law=release(structuredClone(s),'personal-law',3);
 assert.deepEqual([domain.p.deu,domain.p.deliveryDeu,domain.output],[11250002250,2250,1785601]);
 assert.deepEqual([authority.p.deu,authority.output],[45000056250,6926001]);
 assert.deepEqual([law.p.deu,law.p.reserveSpent,law.output],[225090000000,300000,20660401]);
 const scene={location:'realm',combatImpact:true},incoming=damage=>({onSuccess:{damage,damageKind:'magical'}});
 const peer=structuredClone(s);peer.actors.god.location='realm';
 const delivered=applyIntrinsicDurability(peer,a,scene,incoming(law.output),true).plan.onSuccess.damage;
 assert.ok(delivered>10000000&&delivered<peer.actors.god.living.health.maxHp);
 const scarce=structuredClone(s),x=build(scarce,'domain',3);m(scarce).deu=11250002249;
 const sp=plan(scarce,x);assert.equal(prepareInvestment(scarce,{actorId:a,targetId:'contact'},x,{godhood:sp}).reason,'divine-essence');
 const utility=structuredClone(s),plain=build(utility,'domain');delete plain.combat;assert.equal(plan(utility,plain).deu,750);
 const defended=structuredClone(s);defended.actors.god.location='realm';act(defended,op('manifest-authority'));
 const before=m(defended).deu;act(defended,op('fortify-manifestation'));assert.equal(before-m(defended).deu,3750025000);
 const uses=m(defended).manifestation.remaining;assert.equal(divineProtectionCapacity(defended,a,'magical'),1248000);
 assert.equal(protectDivineManifestation(defended,a,scene,incoming(1),true).report,undefined);
 assert.equal(m(defended).manifestation.remaining,uses);assert.equal(m(defended).manifestation.guard,true);
 const strong=protectDivineManifestation(defended,a,scene,incoming(2000000),true);
 assert.equal(strong.report.absorbed,1248000);assert.equal(m(defended).manifestation.remaining,uses-1);
 assert.equal(m(defended).manifestation.guard,false);assert.equal(divineProtectionCapacity(defended,a,'magical'),0);
 assert.equal(applyIntrinsicDurability(defended,a,scene,strong.plan,true).plan.onSuccess.damage,2000000-1248000-intrinsicDurability(defended,a).magical);
 validateGodhood(defended);
 const repair=structuredClone(s);repair.actors.god.living.health.hp-=3000000;
 act(repair,at('deposit-continuity',{amount:160000000}));const h=repair.actors.god.living.health,opening=h.hp,stock=m(repair).continuity.balance;
 act(repair,{...at('restore-continuity',{amount:16}),godhood:{...at('restore-continuity',{amount:16}).godhood,seconds:12}});
 assert.equal(h.hp-opening,2560000);assert.equal(stock-m(repair).continuity.balance,160000000);validateGodhood(repair);
 ctx.diagnostic(JSON.stringify({domain:domain.output,authority:authority.output,personalLaw:law.output,peerDelivered:delivered,ward:strong.report.absorbed,recovery:h.hp-opening}));
});
