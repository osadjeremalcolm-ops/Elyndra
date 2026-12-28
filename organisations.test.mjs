import {test} from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture as fixture,resolve,validate,view,worldView,nextNpcTurn} from './engine.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {freightGoals,medicalFreightNeeds} from './institutional-freight.mjs';
import {livelihoodGoals} from './npc-livelihood.mjs';
import {recruitmentGoals} from './organisations.mjs';
import {dailyCivilian} from './civilian-economy.mjs';
import {emptyWorld} from './world-registry.mjs';
import {decode} from './cloud-adapter.mjs';
import {prepare,reconcile} from './bridge.mjs';
import {inspectInstitutions,inspectOrganisation,executeGameplay,lockedGameplayOperation,inspectScene} from './gameplay.mjs';
const npc=()=>({controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:['notice'],living:ordinaryHuman('Founder'),agency:{personality:{ambition:50,diligence:80,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:5,nextAt:0}}});
const entity={kind:'guild',name:'Ashen Guild',summary:'A guild with shared goals.',links:[]};
const target=(kind,extra={})=>({location:'yard',progress:0,organisation:{id:'guild',kind,seconds:3,cost:0,uses:5,...extra}});
const definition=()=>({entities:{guild:entity},actors:{b:npc()},accounts:['a','guild','b'],organisations:{guild:{entryRole:'member',open:true,roles:{member:{title:'Associate',rank:0,permissions:[]},officer:{title:'Officer',rank:1,permissions:['treasury']},leader:{title:'Master',rank:2,permissions:['appoint','treasury']}},members:{b:{role:'leader'}},objectives:{research:{description:'Research old ruins',required:2,progress:0}}}},targets:{join:target('join'),leave:target('leave'),appoint:target('appoint',{subject:'a',role:'officer'}),gift:target('contribute',{amount:4}),pay:target('withdraw',{amount:3}),task:{location:'yard',progress:0,affiliation:{id:'guild',roles:['member','officer'],objective:'research',progress:1,standing:5}}}});
const author=(s,inputs)=>resolve(s,{requestId:`gm-${s.revision}`,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-register',inputs},'gm');
function setup(){const s=fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Player');s.actors.a.attribute=50;const o=author(s,definition());assert.equal(o.result.status,'committed',o.result.detail);o.state.economy.balances.a=10;return o.state;}
const req=(s,intent,targetId,actorId='a')=>({requestId:`${actorId}-${s.revision}-${intent}`,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,targetId,actorId});
const act=(s,intent,target,actor='a',principal='player')=>resolve(s,req(s,intent,target,actor),principal);
const step=(s,intent,target)=>{const o=act(s,intent,target);assert.equal(o.result.status,'committed',JSON.stringify(o.result));return o.state;};
const reject=(s,intent,target,reason)=>{const before=JSON.stringify(s),o=act(s,intent,target);assert.equal(o.result.reason,reason);assert.equal(o.state,s);assert.equal(JSON.stringify(s),before);};
const joined=()=>step(setup(),'join','join');
const goal=(intent,targetId)=>({id:'job',intent,targetId,motive:'duty',priority:50,repeat:false,done:false});
function turn(s,intent,targetId){s.actors.b.agency.goals=[goal(intent,targetId)];const q=nextNpcTurn(s,'world');assert.ok(q);return resolve(s,q,'world');}
test('runtime institution joins the existing world and members opt in',()=>{let s=setup();assert.deepEqual(view(s,'a','player').memberships,[]);reject(s,'practice','task','organisation-access');s=step(s,'join','join');assert.equal(view(s,'a','player').memberships[0].title,'Associate');reject(s,'join','join','membership-unavailable');s=step(s,'leave','leave');assert.deepEqual(view(s,'a','player').memberships,[]);reject(s,'practice','task','organisation-access');});
test('membership controls shared objective access and persistent standing',()=>{let s=joined();s=step(s,'practice','task');assert.equal(s.organisations.guild.objectives.research.progress,1);assert.equal(view(s,'a','player').memberships[0].standing,5);s=step(s,'practice','task');assert.equal(s.organisations.guild.objectives.research.progress,2);reject(s,'practice','task','objective-complete');assert.equal(s.organisations.guild.members.a.standing,10);});
test('failed task does not contribute progress or standing',()=>{const s=joined();s.actors.a.attribute=0;s.actors.a.proficiency=0;const o=act(s,'practice','task');assert.equal(o.result.success,false);assert.equal(o.state.organisations.guild.objectives.research.progress,0);assert.equal(o.state.organisations.guild.members.a.standing,0);});
test('NPC manager appoints existing member; actor cannot appoint self or spend without authority',()=>{let s=joined();reject(s,'appoint','appoint','organisation-authority');reject(s,'withdraw','pay','organisation-authority');s=step(s,'contribute','gift');const o=turn(s,'appoint','appoint');assert.equal(o.result.institution.appointedRole,'officer');s=o.state;assert.equal(view(s,'a','player').memberships[0].title,'Officer');s=step(s,'withdraw','pay');assert.deepEqual(s.economy.balances,{a:9,guild:1,b:0});reject(s,'withdraw','pay','funds');});
test('last manager cannot leave and closed institutions cannot be joined',()=>{const s=setup();s.actors.b.agency.goals=[goal('leave','leave')];assert.equal(nextNpcTurn(s,'world'),null);s.organisations.guild.open=false;reject(s,'join','join','membership-unavailable');});
test('credential gates entry and appointments independently of standing',()=>{let s=setup();s.economy.professions.smith={skills:[],qualifications:['license'],levels:[{cp:0,title:'Smith'}]};s.organisations.guild.roles.member.credential={profession:'smith',qualification:'license'};reject(s,'join','join','professional-capability');s.actors.a.career={smith:{cp:0,skills:[],qualifications:['license'],reputation:0}};s=step(s,'join','join');s.organisations.guild.roles.officer.credential={profession:'smith',qualification:'license'};assert.equal(turn(s,'appoint','appoint').result.status,'committed');});
test('GM cannot give existing actors membership or replace institutions',()=>{const s=setup();assert.equal(author(s,{organisations:{guild:definition().organisations.guild}}).result.reason,'world-definition');const d=definition();d.entities={new:entity};d.organisations={new:{...d.organisations.guild,members:{a:{role:'leader'}}}};d.accounts=['new'];delete d.actors;delete d.targets;assert.equal(author(s,d).result.reason,'world-definition');});
test('NPC independently discovers an enrollment opportunity',()=>{const s=setup();s.actors.c={...npc(),living:ordinaryHuman('Applicant')};s.targets.join.opportunity={intent:'join',motive:'duty',priority:50,knowledge:'notice',opensAt:0,closesAt:100,uses:1};const q=nextNpcTurn(s,'world');assert.equal(q.actorId,'c');const o=resolve(s,q,'world');assert.equal(o.result.institution.role,'member');assert.equal(o.state.targets.join.opportunity.uses,0);assert.equal(o.state.actors.c.agency.memory[0].intent,'join');});
test('treasury transfers persist exactly once through cloud bridge and private view',()=>{const s=joined(),q=req(s,'contribute','gift'),p=prepare({revision:'p1',text:JSON.stringify(s)},q,'player');assert.equal(p.kind,'write');const n=decode(p.after,'disposable');assert.deepEqual(reconcile({text:p.after},q,'player'),resolve(s,q,'player').result);assert.deepEqual(resolve(n,q,'player'),{state:n,result:resolve(s,q,'player').result});assert.equal(n.economy.balances.guild,4);assert.equal(worldView(n,'player','a').organisations,undefined);assert.equal(worldView(n,'gm').organisations.guild.members.b.role,'leader');});
test('invalid privileged entry, role references and objectives reject saves',()=>{const s=setup();s.organisations.guild.entryRole='leader';assert.throws(()=>validate(s),/privileged entry/);s.organisations.guild.entryRole='member';s.targets.task.affiliation.roles=['fake'];assert.throws(()=>validate(s),/affiliation/);s.targets.task.affiliation.roles=['member'];s.organisations.guild.objectives.research.progress=3;assert.throws(()=>validate(s),/objective/);});
test('institutional work draws on its existing treasury and advances its objective in one action',()=>{let s=joined();s.economy.professions.scribe={skills:[],qualifications:[],levels:[{cp:0,title:'Scribe'}]};s=step(s,'contribute','gift');s.targets.job={location:'yard',progress:0,profession:{kind:'work',profession:'scribe',minimumCP:0,cost:1,seconds:5,dc:1,cp:2,uses:1,requiresSkills:[],requiresQualifications:[],wage:2,fee:0,employer:'guild',reputation:1},affiliation:{id:'guild',roles:['member'],objective:'research',progress:2,standing:8}};const o=act(s,'work','job');assert.equal(o.result.occupation.coinDelta,2);assert.equal(o.result.affiliation.complete,true);assert.equal(o.state.economy.balances.guild,2);assert.equal(o.state.actors.a.career.scribe.cp,0);assert.equal(o.state.actors.a.career.scribe.reputation,1);assert.equal(o.state.organisations.guild.members.a.standing,8);});
test('NPC members use the same affiliated tasks and update collective progress',()=>{let s=setup();s.actors.c={...npc(),living:ordinaryHuman('Applicant')};s.targets.join.opportunity={intent:'join',motive:'duty',priority:50,knowledge:'notice',opensAt:0,closesAt:100,uses:1};s=resolve(s,nextNpcTurn(s,'world'),'world').state;s.actors.c.agency.goals=[goal('practice','task')];s.targets.join2=target('join');s=step(s,'join','join2');s=step(s,'practice','task');const q=nextNpcTurn(s,'world');assert.equal(q.actorId,'c');const o=resolve(s,q,'world');assert.equal(o.result.affiliation.complete,true);assert.equal(o.state.organisations.guild.members.c.standing,5);assert.equal(o.state.organisations.guild.members.a.standing,5);});

function commissionFixture(){
 const s=fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Customer');s.actors.a.attribute=50;
 const d=definition(),material={grade:6,rarity:'rare',purity:100,condition:100,origin:'Test quarry',form:'ingot',properties:{hardness:100},traits:[]};
 Object.assign(d,{items:{metal:{name:'Guild metal',kind:'material',material},hammer:{name:'Guild hammer',kind:'tool'},sword:{name:'Commissioned blade',kind:'weapon'},scrap:{name:'Waste',kind:'material'}},stocks:{guild:{metal:4,hammer:1},a:{},b:{}},professions:{smith:{skills:['forging'],qualifications:[],levels:[{cp:0,title:'Smith'}]}},recipes:{blade:{inputs:{metal:2},tools:{hammer:1},outputs:{sword:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],properties:{hardness:['metal']},challenge:80}}}});
 const g=(kind,extra)=>({location:'yard',progress:0,goods:{kind,cost:0,seconds:3,dc:0,uses:1,...extra}});
 Object.assign(d.targets,{order:g('commission',{commission:{work:'fulfil',price:8}}),cancel:g('cancel-commission',{order:'order'}),fulfil:{...g('craft',{recipe:'blade',dc:10,cost:2,uses:2,institution:{id:'guild',wage:3},order:'order'}),affiliation:{id:'guild',roles:['leader'],objective:'research',progress:1,standing:5}}});
 const r=author(s,d);assert.equal(r.result.status,'committed',JSON.stringify(r.result));const n=r.state;n.economy.balances.a=10;n.economy.balances.guild=3;n.actors.b.career={smith:{cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:70}}};n.actors.b.agency.goals=[goal('craft','fulfil')];validate(n);return n;
}
test('local commission authorises a price and independent guild manufacture settles real stock, wage, payment and delivery exactly once',()=>{
 let s=commissionFixture();assert.equal(nextNpcTurn(s,'world'),null);
 const order=act(s,'commission','order');assert.equal(order.result.success,true);s=order.state;validate(s);assert.equal(s.economy.balances.a,10);assert.equal(view(s,'a','player').commissions[0].status,'open');
 const poor=structuredClone(s);poor.economy.balances.a=7;assert.equal(nextNpcTurn(poor,'world'),null);
 const distant=structuredClone(s);distant.actors.a.location='annex';assert.equal(nextNpcTurn(distant,'world'),null);
 const q=nextNpcTurn(s,'world');assert.ok(q);const r=resolve(s,q,'world');assert.equal(r.result.success,true,JSON.stringify(r.result));validate(r.state);
 const item=r.result.inventory.creation.item;
 assert.equal(r.state.goods.stocks.a[item],1);assert.equal(r.state.goods.stocks.guild[item],undefined);assert.equal(r.state.goods.stocks.guild.metal,2);assert.equal(r.state.goods.stocks.guild.hammer,1);
 assert.deepEqual(r.state.economy.balances,{a:2,guild:8,b:3});assert.equal(r.result.inventory.treasuryDelta,5);assert.equal(r.result.inventory.commission.item,item);assert.equal(r.state.goods.commissions.order.status,'complete');assert.equal(r.state.organisations.guild.objectives.research.progress,1);
 // Expert mastery uses the shared experience-based progression, not the old flat +3.
 assert.equal(r.state.actors.b.career.smith.mastery.forging,71);assert.equal(r.result.inventory.mastery.forging.before,70);assert.equal(r.result.inventory.mastery.forging.after,71);assert.ok(r.result.inventory.mastery.forging.experience.earned>=30);assert.deepEqual(resolve(r.state,q,'world').result,r.result);assert.equal(nextNpcTurn(r.state,'world'),null);
 reject(r.state,'cancel-commission','cancel','commission-unavailable');const invalid=structuredClone(r.state);invalid.goods.commissions.order.item='sword';assert.throws(()=>validate(invalid),/invalid workshop commission/);
});
test('failed guild commission consumes workshop material, not customer funds, and customer can cancel an open order',()=>{
 let s=step(commissionFixture(),'commission','order');s.actors.b.attribute=10;s.actors.b.proficiency=0;s.targets.fulfil.goods.dc=15;
 let failed;for(let seed=1;seed<=50&&!failed;seed++){const trial=structuredClone(s);trial.rng=seed;const q=nextNpcTurn(trial,'world');if(q){const r=resolve(trial,q,'world');if(r.result.status==='committed'&&!r.result.success)failed=r;}}
 assert.ok(failed);validate(failed.state);assert.equal(failed.state.goods.commissions.order.status,'open');assert.deepEqual(failed.state.economy.balances,s.economy.balances);assert.equal(failed.state.goods.stocks.guild.metal,2);assert.equal(failed.state.goods.stocks.guild.scrap,1);
 const n=step(failed.state,'cancel-commission','cancel');validate(n);assert.equal(n.goods.commissions.order.status,'cancelled');assert.equal(nextNpcTurn(n,'world'),null);assert.equal(n.economy.balances.a,10);
});

test('a workmanship guarantee preserves workshop ownership and customer funds when a successful item falls short',()=>{
 let s=commissionFixture();s.targets.order.goods.commission.minimumQuality=90;s.actors.b.career.smith.mastery.forging=10;s.actors.b.attribute=100;
 s=step(s,'commission','order');const q=nextNpcTurn(s,'world');assert.ok(q);const r=resolve(s,q,'world');assert.equal(r.result.success,true,JSON.stringify(r.result));validate(r.state);
 const item=r.result.inventory.creation.item;
 assert.ok(r.result.inventory.creation.quality<90);assert.equal(r.state.goods.stocks.guild[item],1);assert.equal(r.state.goods.stocks.a[item],undefined);
 assert.equal(r.state.goods.items[item].creationRecord.institution,'guild');assert.equal(r.state.goods.items[item].creationRecord.maker,'b');
 assert.equal(r.result.inventory.commission.declinedItem,item);assert.equal(r.state.goods.commissions.order.status,'open');assert.equal(r.state.economy.balances.a,10);assert.equal(r.state.economy.balances.b,3);assert.equal(r.state.economy.balances.guild,0);assert.equal(r.result.inventory.treasuryDelta,-3);
 assert.equal(view(r.state,'a','player').commissions[0].minimumQuality,90);
 const bad=structuredClone(r.state);bad.goods.items[item].creationRecord.institution='nonexistent';assert.throws(()=>validate(bad),/invalid crafted item/);
 assert.equal(step(r.state,'cancel-commission','cancel').goods.commissions.order.status,'cancelled');
});


test('institutional alchemist manufactures disclosed medicinal supply, clinical buyer obtains actual dose and workshop replenishes demand',()=>{
 let s=fixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Clinician');s.actors.a.attribute=50;
 const d=definition(),herb={name:'Medicinal herb',kind:'material',material:{grade:4,rarity:'uncommon',purity:100,condition:100,origin:'Guild garden',form:'herb',properties:{medicine:100},traits:[]}};
 Object.assign(d,{items:{herb,dose:{name:'Guild restorative',kind:'medicine'},tool:{name:'Preparation tools',kind:'tool'},scrap:{name:'Spoiled residue',kind:'material'}},stocks:{guild:{herb:4,tool:1},a:{},b:{}},professions:{alchemy:{skills:['preparation'],qualifications:[],levels:[{cp:0,title:'Alchemist'}]},medicine:{skills:['diagnosis'],qualifications:['clinical-license'],levels:[{cp:0,title:'Clinician'}]}},recipes:{restorative:{inputs:{herb:2},tools:{tool:1},outputs:{dose:1},failure:{scrap:1},creation:{profession:'alchemy',skills:['preparation'],properties:{medicine:['herb']},challenge:50,medicine:{property:'medicine',divisor:2,maximum:40,seconds:30}}}}});
 d.organisations.guild.livelihood={coinReserve:1,stock:{dose:1},opportunities:{brew:'notice'}};
 Object.assign(d.targets,{brew:{location:'yard',progress:0,goods:{kind:'craft',recipe:'restorative',cost:1,seconds:10,dc:8,uses:2,institution:{id:'guild',wage:2}},affiliation:{id:'guild',roles:['leader'],standing:1}},buyDose:{location:'yard',progress:0,goods:{kind:'buy',item:'dose',vendor:'guild',quantity:1,price:5,cost:0,seconds:2,dc:0,uses:3,medicineSupply:{design:'restorative',minimumPotency:20}}},clinic:{location:'yard',progress:0,healthCare:{kind:'treat',hp:40,cost:0,seconds:30,uses:3,credential:{profession:'medicine',qualification:'clinical-license'},medicine:{item:'dose',amount:1,design:'restorative',minimumPotency:20}}},license:{location:'yard',progress:0,profession:{kind:'qualify',profession:'medicine',minimumCP:0,cost:0,seconds:3,dc:1,cp:0,uses:1,requiresSkills:[],requiresQualifications:[],wage:0,fee:1,employer:'guild',reputation:1,qualification:'clinical-license'}}});
 const registered=author(s,d);assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 s.economy.balances.a=12;s.economy.balances.guild=4;
 s.actors.b.career={alchemy:{cp:0,skills:['preparation'],qualifications:[],reputation:0,mastery:{preparation:70}}};
 s.actors.a.living.health.hp=30;validate(s);
 reject(s,'buy','buyDose','stock');reject(s,'treat','clinic','professional-capability');
 const produce=n=>{n.time=Math.max(n.time,n.actors.b.agency.routine.nextAt);const q=nextNpcTurn(n,'world');assert.ok(q);const out=resolve(n,q,'world');assert.equal(out.result.success,true,JSON.stringify(out.result));assert.equal(out.result.npcAction.targetId,'brew');validate(out.state);return out;};
 let made=produce(s);s=made.state;const item=made.result.inventory.creation.item,expected=Math.min(40,Math.floor(made.result.inventory.creation.properties.medicine/2));
 assert.ok(expected>=20);assert.equal(s.goods.stocks.guild[item],1);assert.equal(s.goods.stocks.guild.herb,2);assert.equal(s.economy.balances.b,2);
 s.time=s.actors.b.agency.routine.nextAt;assert.equal(nextNpcTurn(s,'world'),null);
 const purchased=act(s,'buy','buyDose');assert.equal(purchased.result.success,true);s=purchased.state;assert.equal(purchased.result.inventory.items[item],1);assert.equal(s.goods.stocks.a.dose,undefined);assert.equal(s.goods.stocks.guild[item],undefined);
 reject(s,'treat','clinic','professional-capability');s=step(s,'qualify','license');
 const q=req(s,'treat','clinic'),treated=resolve(s,q,'player');assert.equal(treated.result.status,'committed',JSON.stringify(treated.result));s=treated.state;validate(s);
 assert.equal(treated.result.health.hpDelta,expected);assert.equal(treated.result.health.medicineConsumed.item,item);assert.equal(s.goods.stocks.a[item],undefined);assert.deepEqual(resolve(s,q,'player'),treated);
 const replenished=produce(s);s=replenished.state;const second=replenished.result.inventory.creation.item;assert.notEqual(second,item);assert.equal(s.goods.stocks.guild[second],1);assert.equal(s.goods.stocks.guild.herb,undefined);assert.equal(s.goods.stocks.guild.tool,1);assert.deepEqual(s.economy.balances,{a:6,guild:6,b:4});
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});

test('an institutional facility is maintained by an authorised professional using shared stock',()=>{
 let s=commissionFixture();s.actors.b.attribute=100;
 const g=(kind,extra)=>({location:'yard',progress:0,goods:{kind,cost:0,seconds:5,dc:1,uses:5,institution:{id:'guild',wage:0},...extra},affiliation:{id:'guild',roles:['leader'],standing:0}});
 const d={profession:'smith',skills:['forging'],challenge:30,properties:{hardness:['metal']}};
 const r=author(s,{items:{fixedBench:{name:'Guild workshop bench',kind:'facility'},workpiece:{name:'Finished workpiece',kind:'goods'}},recipes:{buildBench:{inputs:{metal:1},tools:{hammer:1},outputs:{fixedBench:1},failure:{scrap:1},creation:{...d,gradeCeiling:'Epic',facility:{access:'private',durability:{property:'hardness',divisor:1,wear:70}}}},useBench:{inputs:{metal:1},tools:{hammer:1},outputs:{workpiece:1},failure:{scrap:1},creation:{...d,capabilities:{hardness:50}}}},targets:{buildBench:g('craft',{recipe:'buildBench'}),useBench:g('craft',{recipe:'useBench'})}});
 assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 let x=turn(s,'craft','buildBench');assert.equal(x.result.success,true);s=x.state;const item=x.result.inventory.creation.item;
 // An Epic ceiling cannot promote an ordinary working bench.
 assert.equal(x.result.inventory.creation.gradeName,'Uncommon');assert.equal(x.result.inventory.creation.provisional,true);assert.equal(s.goods.items[item].creationRecord.institution,'guild');assert.equal(s.goods.stocks.guild[item],undefined);
 // The same independent enterprise policy now recognises its permanent
 // construction and produces workpieces instead of another bench.
 s.actors.b.agency.goals=[];s.organisations.guild.livelihood={coinReserve:0,stock:{fixedBench:1,workpiece:1,metal:1},opportunities:{buildBench:'notice',useBench:'notice'}};validate(s);
 const autonomous=(n,expected)=>{n.time=Math.max(n.time,n.actors.b.agency.routine.nextAt);const q=nextNpcTurn(n,'world');assert.ok(q);const o=resolve(n,q,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);assert.equal(o.result.npcAction.targetId,expected);assert.deepEqual(resolve(o.state,q,'world').result,o.result);return o;};
 x=autonomous(s,'useBench');s=x.state;assert.equal(x.result.inventory.facilityWear[0].wear,70);
 s.time=Math.max(s.time,s.actors.b.agency.routine.nextAt);assert.equal(nextNpcTurn(s,'world'),null);
 const repair=author(s,{targets:{maintainBench:g('repair',{item,repair:{profession:'smith',skill:'forging',minimumMastery:10,challenge:30,material:'metal',quantity:1,restore:70,tool:'hammer'}})}});
 assert.equal(repair.result.status,'committed',JSON.stringify(repair.result));s=repair.state;
 assert.equal(act(s,'repair','maintainBench').result.reason,'organisation-access');
 s.organisations.guild.livelihood.opportunities.maintainBench='notice';validate(s);
 const before=s.goods.stocks.guild.metal;x=autonomous(s,'maintainBench');assert.equal(x.result.success,true);assert.equal(x.result.inventory.repair.restored,70);assert.equal(x.result.inventory.institution,'guild');assert.equal(x.state.goods.stocks.guild.metal,before-1);assert.deepEqual(x.state.goods.stocks.b,{});assert.deepEqual(decode(JSON.stringify(x.state),x.state.campaignId),x.state);
});

test('ordinary crafted products reach buyers through design-based market offers and independent workshops replenish sold stock',()=>{
 let s=commissionFixture();s.actors.b.attribute=100;s.actors.b.agency.goals=[];
 const offer=(minimumQuality)=>({location:'yard',progress:0,goods:{kind:'buy',item:'sword',vendor:'guild',quantity:1,price:5,cost:0,seconds:3,dc:0,uses:3,creationSupply:{design:'blade',minimumQuality},market:{stockTarget:1,minPercent:100,maxPercent:200}}});
 const registered=author(s,{targets:{makeStock:{location:'yard',progress:0,goods:{kind:'craft',recipe:'blade',cost:1,seconds:10,dc:8,uses:3,institution:{id:'guild',wage:2}},affiliation:{id:'guild',roles:['leader'],standing:0}},shopBlade:offer(50),masterwork:offer(100)}});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 s.organisations.guild.livelihood={coinReserve:1,stock:{sword:1},opportunities:{makeStock:'notice'}};validate(s);
 reject(s,'buy','shopBlade','stock');
 const produce=n=>{n.time=Math.max(n.time,n.actors.b.agency.routine.nextAt);const q=nextNpcTurn(n,'world');assert.ok(q);const o=resolve(n,q,'world');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.result.success,true);assert.equal(o.result.npcAction.targetId,'makeStock');validate(o.state);return o;};
 let made=produce(s);s=made.state;const first=made.result.inventory.creation.item;
 assert.ok(made.result.inventory.creation.quality>=50);assert.ok(made.result.inventory.creation.quality<100);reject(s,'buy','masterwork','stock');
 s.time=s.actors.b.agency.routine.nextAt;assert.equal(nextNpcTurn(s,'world'),null);
 const purchase=act(s,'buy','shopBlade');assert.equal(purchase.result.status,'committed',JSON.stringify(purchase.result));s=purchase.state;
 assert.equal(purchase.result.inventory.coinDelta,-5);assert.equal(s.goods.stocks.a[first],1);assert.equal(s.goods.stocks.a.sword,undefined);assert.equal(s.goods.stocks.guild[first],undefined);
 assert.deepEqual(s.economy.balances,{a:5,guild:6,b:2});
 made=produce(s);s=made.state;const second=made.result.inventory.creation.item;
 assert.notEqual(second,first);assert.equal(s.goods.stocks.guild[second],1);assert.equal(s.goods.stocks.guild.metal,undefined);
 const q=req(s,'buy','shopBlade'),last=resolve(s,q,'player');assert.equal(last.result.status,'committed',JSON.stringify(last.result));s=last.state;
 assert.equal(s.goods.stocks.a[second],1);assert.equal(s.goods.stocks.a[first],1);assert.deepEqual(s.economy.balances,{a:0,guild:9,b:4});
 assert.deepEqual(resolve(s,q,'player').result,last.result);
 s.time=Math.max(s.time,s.actors.b.agency.routine.nextAt);assert.equal(nextNpcTurn(s,'world'),null);reject(s,'buy','shopBlade','stock');assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});


test('a player charters their own guild with earned funds, recruits through ordinary membership, and runs its treasury and offices',async()=>{
 let s=setup();s.actors.a.knowledge.push('fact-charter');
 // Register the actual local charter; existing roles and economic accounts
 // are still protected from GM assignment to existing actors.
 s.actors.a.knowledge.pop();
 const charter={location:'yard',progress:0,organisation:{id:'guild',kind:'found',seconds:60,cost:0,uses:5,founding:{kind:'guild',knowledge:'fact-charter',minimumCapital:5,fee:2,roles:{member:{title:'Member',rank:0,permissions:[]},officer:{title:'Steward',rank:1,permissions:['treasury']},leader:{title:'Guildmaster',rank:2,permissions:['appoint','treasury','command']}},entryRole:'member',leaderRole:'leader'}}};
 const reg=author(s,{facts:{'fact-charter':{entityId:'guild',text:'Local independent guild charters are available.',kind:'fact',discovery:'narrative'}},targets:{charter}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 const inspect=(state,targetId,intent,inputs,actor='a',principal='player')=>inspectOrganisation({text:JSON.stringify(state)},state.campaignId,principal,actor,targetId,intent,inputs);
 const design={founding:{name:'Silver Lantern Guild',capital:6,open:true}};
 assert.equal(inspectInstitutions({text:JSON.stringify(s)},s.campaignId,'player','a').charters.length,0);assert.equal(inspect(s,'charter','found',design).ready,false);
 const reveal=resolve(s,{requestId:'charter-notice',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-charter']}},'gm');assert.equal(reveal.result.status,'committed');s=reveal.state;
 const snapshot=JSON.stringify(s),plan=inspect(s,'charter','found',design);assert.equal(plan.ready,true,JSON.stringify(plan));assert.equal(plan.capital,6);assert.equal(plan.fee,2);assert.equal(JSON.stringify(s),snapshot);
 assert.equal(inspect(s,'charter','found',{founding:{...design.founding,capital:4}}).reason,'organisation-capital');
 assert.equal(inspect(s,'charter','found',{founding:{...design.founding,capital:20}}).reason,'funds');
 const request={...req(s,'found','charter'),inputs:plan.inputs};
 const made=resolve(s,request,'player');assert.equal(made.result.status,'committed',JSON.stringify(made.result));const org=made.result.institution.id;s=made.state;validate(s);
 assert.equal(s.economy.balances.a,2);assert.equal(s.economy.balances.guild,2);assert.equal(s.economy.balances[org],6);assert.equal(s.organisations[org].members.a.role,'leader');assert.deepEqual(s.goods.stocks[org],{});assert.equal(s.time,60);assert.deepEqual(resolve(s,request,'player'),made);
 assert.equal(inspect(s,'charter','found',design).reason,'organisation-name-unavailable');
 const record=state=>inspectInstitutions({text:JSON.stringify(state)},state.campaignId,'player','a').management.find(x=>x.id===org);
 assert.equal(record(s).coins,6);assert.equal(record(s).members.length,1);assert.equal(record(s).controls.length,20);assert.ok(record(s).controls.some(x=>x.intent==='allocate-military'));assert.ok(record(s).controls.some(x=>x.intent==='release-military'));
 // Other participants decide whether to join; no memberships are generated.
 s.actors.c={...structuredClone(s.actors.a),controller:'other',knowledge:[]};s.economy.balances.c=0;validate(s);
 assert.equal(act(s,'join',org+'-join','c','other').result.reason,'organisation-knowledge');s.actors.c.knowledge.push('fact-'+org);
 let joined=act(s,'join',org+'-join','c','other');assert.equal(joined.result.status,'committed');s=joined.state;
 assert.equal(inspect(s,org+'-withdraw','withdraw',{amount:1},'c','other').reason,'organisation-authority');
 const manage=(intent,inputs)=>{const plan=inspect(s,org+'-'+intent,intent,inputs);assert.equal(plan.ready,true,JSON.stringify(plan));const q={...req(s,intent,plan.targetId),inputs:plan.inputs},out=resolve(s,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;validate(s);};
 manage('appoint',{subject:'c',role:'officer'});assert.equal(s.organisations[org].members.c.role,'officer');
 manage('withdraw',{amount:3});manage('contribute',{amount:2});assert.equal(s.economy.balances.a,3);assert.equal(record(s).coins,5);
 assert.equal(inspectInstitutions({text:JSON.stringify(s)},s.campaignId,'other','c').management.find(x=>x.id===org).members,undefined);
 reject(s,'leave',org+'-leave','last-manager');
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});


function recruitingGuild(){
 let s=setup();s.organisations.guild.open=false;
 const d={actors:{c:{...npc(),living:ordinaryHuman('Applicant'),knowledge:[]}},accounts:['c'],professions:{scribe:{skills:[],qualifications:[],levels:[{cp:0,title:'Scribe'}]}},targets:{invite:{...target('invite-member'),organisation:{...target('invite-member').organisation,variable:true}},job:{location:'yard',progress:0,profession:{kind:'work',profession:'scribe',minimumCP:0,cost:1,seconds:5,dc:1,cp:2,uses:2,requiresSkills:[],requiresQualifications:[],wage:2,fee:0,employer:'guild',reputation:1},affiliation:{id:'guild',roles:['officer'],standing:3}}}};
 const registered=author(s,d);assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 return s;
}
test('an independent job invitation interrupts the applicant, then a personal reply controls membership and pay',async()=>{
 const {compactScene}=await import('./gm-turn.mjs');
 const spec={subject:'a',role:'officer',bonus:3,work:'job'};
 const disclosure=author(recruitingGuild(),{stocks:{guild:{}},
  entities:{applicant:{kind:'person',name:'Player',summary:'A prospective scribe.',links:[{kind:'actor',id:'a'}]}},
  facts:{'fact-applicant':{kind:'fact',discovery:'narrative',entityId:'applicant',text:'The scribe has applied to the guild.'}}});
 assert.equal(disclosure.result.status,'committed');
 const s=disclosure.state;
 s.actors.b.knowledge.push('fact-applicant');s.economy.balances.guild=7;
 s.organisations.guild.livelihood={coinReserve:1,stock:{},opportunities:{},staffing:[{control:'invite',fact:'fact-applicant',...spec}]};
 validate(s);
 const skilled=structuredClone(s),applicant=skilled.actors.a;
 skilled.economy.professions.scribe.skills=['copying'];
 Object.assign(skilled.targets.job.profession,{minimumCP:100,minimumMastery:{copying:40},recognition:{reputation:5}});
 applicant.career={scribe:{skills:['copying'],cp:100,mastery:{copying:39},reputation:5,qualifications:[]}};
 validate(skilled);
 const vacancy=()=>recruitmentGoals(skilled,'b').some(g=>g.targetId==='invite');
 assert.equal(vacancy(),false);
 Object.assign(applicant.career.scribe,{cp:0,mastery:{copying:40},reputation:4});
 assert.equal(vacancy(),false);
 applicant.career.scribe.reputation=5;validate(skilled);
 assert.equal(vacancy(),true);
 const wait=req(s,'wait','wait-60'),opts={repeat:4,worldTurns:1};
 const offer=lockedGameplayOperation(s,wait,'player',opts);
 assert.equal(offer.result.activity.completed,1);assert.equal(offer.result.activity.stop,'changed-circumstances');
 assert.equal(offer.result.action.windows.find(x=>x.kind==='institution-decision').title,'Membership offered');
 assert.equal(offer.state.organisations.guild.members.a,undefined);assert.equal(offer.state.economy.balances.guild,7);
 const pending=decode(JSON.stringify(offer.state),s.campaignId),scene=compactScene(pending,'a');
 const panel=scene.status.windows.find(w=>w.kind==='institution-offers');
 assert.equal(panel.sections[0].rows.find(x=>x.label==='Joining bonus').value,3);
 assert.equal(panel.sections[0].rows.find(x=>x.label==='Wage').value,2);
 const response=(state,intent)=>{
  const option=panel.options.find(x=>x.intent===intent);
  return lockedGameplayOperation(state,req(state,intent,option.targetId),'player',{worldTurns:0});
 };
 const poor=structuredClone(pending);poor.economy.balances.guild=2;
 assert.deepEqual(compactScene(poor,'a').options.filter(x=>x.kind==='institution-response').map(x=>x.intent),['decline-recruitment']);
 assert.equal(response(poor,'accept-recruitment').result.reason,'funds');
 const declined=response(pending,'decline-recruitment');
 assert.equal(declined.state.organisations.guild.members.a,undefined);assert.equal(declined.state.economy.balances.guild,7);
 const accepted=response(pending,'accept-recruitment');
 assert.equal(accepted.state.organisations.guild.members.a.role,'officer');assert.equal(accepted.state.economy.balances.guild,4);
 assert.ok(!compactScene(accepted.state,'a').options.some(x=>x.kind==='institution-response'));
 const worked=step(accepted.state,'work','job');
 assert.equal(worked.economy.balances.a,s.economy.balances.a+5);assert.equal(worked.economy.balances.guild,2);
 const again=lockedGameplayOperation(worked,wait,'player',opts);
 assert.equal(again.state,worked);assert.deepEqual(again.result.action,offer.result.action);
});

test('closed guild recruitment preserves independent consent, negotiated role and paid ordinary employment',()=>{
 let s=recruitingGuild();
 // Existing founder is controlled independently by the player for this
 // disposable fixture; no gameplay registration grants the office.
 s.actors.b.controller='manager';delete s.actors.b.agency;s.economy.balances.guild=7;
 s.actors.c.agency.personality.ambition=80;s.actors.c.agency.personality.sociability=80;validate(s);
 const spec={subject:'c',role:'officer',bonus:3,work:'job'},inspect=(state,actor,principal,targetId,intent,inputs)=>inspectOrganisation({text:JSON.stringify(state)},state.campaignId,principal,actor,targetId,intent,inputs);
 assert.equal(act(s,'join','join','c','world').result.reason,'npc-autonomous');
 assert.equal(inspect(s,'b','manager','invite','invite-member',{...spec,role:'leader'}).reason,'organisation-authority');
 const before=JSON.stringify(s),preview=inspect(s,'b','manager','invite','invite-member',spec);assert.equal(preview.ready,true,JSON.stringify(preview));assert.equal(JSON.stringify(s),before);
 const q={...req(s,'invite-member','invite','b'),inputs:preview.inputs},offered=resolve(s,q,'manager');assert.equal(offered.result.status,'committed',JSON.stringify(offered.result));s=offered.state;validate(s);
 const key=offered.result.institution.offer;assert.equal(s.organisations.guild.members.c,undefined);assert.equal(s.economy.balances.guild,7);assert.equal(nextNpcTurn(s,'world').actorId,'c');assert.deepEqual(resolve(s,q,'manager'),offered);
 const outsider=inspectInstitutions({text:JSON.stringify(s)},s.campaignId,'player','a');assert.deepEqual(outsider.recruitment,[]);
 const unwilling=structuredClone(s);unwilling.actors.c.agency.personality.ambition=0;unwilling.actors.c.agency.personality.sociability=0;unwilling.actors.c.agency.personality.caution=100;
 const refusal=resolve(unwilling,nextNpcTurn(unwilling,'world'),'world');assert.equal(refusal.result.institution.status,'declined');assert.equal(refusal.state.organisations.guild.members.c,undefined);assert.equal(refusal.state.economy.balances.guild,7);
 const contextual=req(unwilling,'accept-recruitment',key+'-accept-recruitment','c');
 assert.equal(resolve(unwilling,contextual,'player').result.reason,'unauthorized');assert.equal(resolve(unwilling,contextual,'world').result.reason,'npc-autonomous');
 const gmAccept=resolve(unwilling,contextual,'gm');assert.equal(gmAccept.result.institution.status,'accepted');assert.equal(gmAccept.state.economy.balances.c,3);assert.deepEqual(resolve(gmAccept.state,contextual,'gm'),gmAccept);validate(gmAccept.state);
 const lack=structuredClone(unwilling);lack.economy.balances.guild=2;assert.equal(resolve(lack,contextual,'gm').result.reason,'funds');
 const gmDecline=resolve(s,req(s,'decline-recruitment',key+'-decline-recruitment','c'),'gm');assert.equal(gmDecline.result.institution.status,'declined');
 const revoked=resolve(s,req(s,'revoke-recruitment',key+'-revoke-recruitment','b'),'manager');assert.equal(revoked.result.institution.status,'revoked');assert.equal(nextNpcTurn(revoked.state,'world'),null);
 const poor=structuredClone(s);poor.economy.balances.guild=2;const noFunds=resolve(poor,nextNpcTurn(poor,'world'),'world');assert.equal(noFunds.result.institution.status,'declined');
 const acceptRequest=nextNpcTurn(s,'world'),accepted=resolve(s,acceptRequest,'world');assert.equal(accepted.result.institution.status,'accepted',JSON.stringify(accepted.result));s=accepted.state;validate(s);
 assert.equal(s.organisations.guild.members.c.role,'officer');assert.equal(s.economy.balances.c,3);assert.equal(s.economy.balances.guild,4);assert.deepEqual(resolve(s,acceptRequest,'world'),accepted);
 s.time=s.actors.c.agency.routine.nextAt;
 const work=resolve(s,nextNpcTurn(s,'world'),'world');assert.equal(work.result.npcAction.targetId,'job');assert.equal(work.result.success,true);assert.equal(work.state.economy.balances.c,5);assert.equal(work.state.economy.balances.guild,2);assert.equal(work.state.actors.c.career.scribe.cp,0);assert.equal(work.state.actors.c.career.scribe.reputation,1);validate(work.state);
 assert.deepEqual(decode(JSON.stringify(work.state),work.state.campaignId),work.state);
 const ending=author(work.state,{targets:{endEmployment:{...target('end-employment'),organisation:{...target('end-employment').organisation,variable:true}}}});assert.equal(ending.result.status,'committed',JSON.stringify(ending.result));
 const end=resolve(ending.state,{...req(ending.state,'end-employment','endEmployment','b'),inputs:{offer:key}},'manager');assert.equal(end.result.status,'committed',JSON.stringify(end.result));assert.equal(end.state.organisations.guild.recruitment[key].status,'ended');assert.equal(end.state.organisations.guild.members.c.role,'officer');
 end.state.time=Math.max(end.state.time,end.state.actors.c.agency.routine.nextAt);assert.equal(nextNpcTurn(end.state,'world'),null);validate(end.state);
});


test('guild leader creates a subordinate office and delegates a funded operating policy through actual local briefings',()=>{
 let s=commissionFixture();
 s.actors.b.controller='manager';delete s.actors.b.agency;s.economy.balances.guild=9;
 const controls=Object.fromEntries(['create-role','set-recruitment','configure-policy','brief-member'].map(kind=>[kind,{...target(kind),organisation:{...target(kind).organisation,variable:true}}]));
 const registered=author(s,{actors:{c:{...npc(),living:ordinaryHuman('Independent smith'),knowledge:[]}},accounts:['c'],stocks:{c:{}},facts:{'fact-workshop-order':{entityId:'guild',text:'The workshop must maintain one finished blade.',kind:'fact',discovery:'narrative'}},targets:controls});
 assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 s.actors.b.knowledge.push('fact-workshop-order');s.actors.c.career={smith:{cp:0,skills:['forging'],qualifications:[],reputation:0,mastery:{forging:70}}};s.actors.c.attribute=100;
 const manage=(intent,inputs)=>{const q={...req(s,intent,intent,'b'),inputs},before=JSON.stringify(s),preview=inspectOrganisation({text:before},s.campaignId,'manager','b',intent,intent,inputs);assert.equal(preview.ready,true,JSON.stringify(preview));assert.equal(JSON.stringify(s),before);const out=resolve(s,q,'manager');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.deepEqual(resolve(out.state,q,'manager'),out);s=out.state;validate(s);};
 const overreach={role:'overlord',definition:{title:'Overlord',rank:3,permissions:['appoint','treasury']}};
 assert.equal(resolve(s,{...req(s,'create-role','create-role','b'),inputs:overreach},'manager').result.reason,'organisation-authority');
 manage('create-role',{role:'smith',definition:{title:'Workshop Smith',rank:1,permissions:[]}});
 assert.equal(s.organisations.guild.roles.smith.title,'Workshop Smith');
 // Registered task and voluntary membership are still governed by their
 // original owners; prepare a local production opportunity for this office.
 const task=author(s,{targets:{makeStock:{location:'yard',progress:0,goods:{kind:'craft',recipe:'blade',cost:1,seconds:10,dc:8,uses:2,institution:{id:'guild',wage:2}},affiliation:{id:'guild',roles:['smith'],standing:2}},assign:{...target('appoint',{subject:'c',role:'smith'})}}});
 assert.equal(task.result.status,'committed',JSON.stringify(task.result));s=task.state;
 // Use an independent public membership action instead of GM insertion.
 s.actors.c.controller='other';const agency=s.actors.c.agency;delete s.actors.c.agency;let joined=act(s,'join','join','c','other');assert.equal(joined.result.status,'committed');s=joined.state;s.actors.c.controller='world';s.actors.c.agency=agency;
 const appointed=act(s,'appoint','assign','b','manager');assert.equal(appointed.result.status,'committed',JSON.stringify(appointed.result));s=appointed.state;
 manage('set-recruitment',{open:false});assert.equal(s.organisations.guild.open,false);
 const policy={coinReserve:2,stock:{sword:1},opportunities:{makeStock:'fact-workshop-order'}};
 assert.equal(resolve(s,{...req(s,'configure-policy','configure-policy','b'),inputs:{policy:{...policy,opportunities:{makeStock:'unknown'}}}},'manager').result.reason,'organisation-knowledge');
 manage('configure-policy',{policy});assert.equal(nextNpcTurn(s,'world'),null);
 manage('brief-member',{subject:'c',work:'makeStock'});assert.ok(s.actors.c.knowledge.includes('fact-workshop-order'));
 const q=nextNpcTurn(s,'world');assert.ok(q);const produced=resolve(s,q,'world');assert.equal(produced.result.status,'committed',JSON.stringify(produced.result));assert.equal(produced.result.success,true);assert.equal(produced.result.npcAction.targetId,'makeStock');assert.equal(produced.state.economy.balances.guild,7);assert.equal(produced.state.economy.balances.c,2);assert.equal(produced.state.goods.stocks.guild[produced.result.inventory.creation.item],1);
 produced.state.time=produced.state.actors.c.agency.routine.nextAt;assert.equal(nextNpcTurn(produced.state,'world'),null);validate(produced.state);
});


function manageAtOffice(s,intent,targetId,inputs){
 const q={...req(s,intent,targetId,'b'),...(inputs?{inputs}:{})},out=resolve(s,q,'manager');
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.deepEqual(resolve(out.state,q,'manager'),out);
 validate(out.state);return out;
}
const guildRecord=s=>inspectInstitutions({text:JSON.stringify(s)},s.campaignId,'manager','b').management.find(x=>x.id==='guild');
function officeFixture(){
 let s=commissionFixture();s.actors.b.attribute=100;s.actors.b.controller='manager';delete s.actors.b.agency;
 const building={profession:'smith',skills:['forging'],challenge:30,properties:{hardness:['metal']},facility:{access:'private',durability:{property:'hardness',divisor:1,wear:1}}};
 const build=location=>({location,progress:0,goods:{kind:'craft',recipe:'hall',cost:0,seconds:5,dc:1,uses:1,institution:{id:'guild',wage:0}},affiliation:{id:'guild',roles:['leader'],standing:0}});
 const designate=location=>({location,progress:0,organisation:{id:'guild',kind:'establish-office',variable:true,seconds:3,cost:0,uses:3}});
 const reg=author(s,{items:{hall:{name:'Guild hall',kind:'building'}},recipes:{hall:{inputs:{metal:1},tools:{hammer:1},outputs:{hall:1},failure:{scrap:1},creation:building}},targets:{buildHQ:build('yard'),buildBranch:build('annex'),designateHQ:designate('yard'),designateBranch:designate('annex'),toAnnex:{location:'yard',progress:0,travel:{to:'annex',cost:0,seconds:10}},toYard:{location:'annex',progress:0,travel:{to:'yard',cost:0,seconds:10}}}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 const managed=(...args)=>{const out=manageAtOffice(s,...args);s=out.state;return out.result;};
 const rejectOffice=(targetId,inputs,reason)=>assert.equal(resolve(s,{...req(s,'establish-office',targetId,'b'),inputs},'manager').result.reason,reason);
 rejectOffice('designateHQ',{facility:'hall',name:'Main hall',office:'headquarters'},'office-unavailable');
 const hq=managed('craft','buildHQ').inventory.creation.item;
 rejectOffice('designateHQ',{facility:hq,name:'Main hall',office:'branch'},'office-unavailable');
 const headquarters=managed('establish-office','designateHQ',{facility:hq,name:'Main hall',office:'headquarters'});
 assert.equal(headquarters.institution.facility,hq);assert.equal(s.organisations.guild.offices[hq].office,'headquarters');assert.equal(s.goods.stocks.guild[hq],undefined);
 const record=()=>guildRecord(s);
 assert.equal(record().offices.length,1);assert.ok(record().controls.some(x=>x.intent==='withdraw'));
 rejectOffice('designateHQ',{facility:hq,name:'Duplicate',office:'headquarters'},'office-unavailable');
 managed('move','toAnnex');
 rejectOffice('designateBranch',{facility:hq,name:'Remote hall',office:'branch'},'office-unavailable');
 const branch=managed('craft','buildBranch').inventory.creation.item;
 managed('establish-office','designateBranch',{facility:branch,name:'Annex hall',office:'branch'});
 assert.equal(record().offices.length,2);assert.equal(record().offices.find(x=>x.facility===branch).location,'annex');
 const withdraw=record().controls.find(x=>x.intent==='withdraw').targetId;assert.equal(s.targets[withdraw].location,'annex');
 const prior=s.economy.balances.guild;s.economy.balances.guild=5;
 managed('withdraw',withdraw,{amount:2});assert.equal(s.economy.balances.guild,3);
 const foreign=inspectInstitutions({text:JSON.stringify(s)},s.campaignId,'player','a');assert.ok(!foreign.management.some(x=>x.id==='guild'));
 managed('move','toYard');assert.equal(resolve(s,{...req(s,'withdraw',withdraw,'b'),inputs:{amount:1}},'manager').result.reason,'access');
 assert.equal(s.goods.items[hq].creationRecord.institution,'guild');assert.equal(s.goods.items[branch].creationRecord.institution,'guild');
 return {s,hq,branch};
}
test('headquarters and branches require actual institution-owned local premises and provide site-scoped administration',()=>{
 let {s,hq,branch}=officeFixture();
 const managed=(...args)=>{const out=manageAtOffice(s,...args);s=out.state;return out.result;};
 const record=()=>guildRecord(s);
 const dispatch=record().controls.find(x=>x.intent==='dispatch-freight').targetId;
 const cargo=managed('dispatch-freight',dispatch,{from:hq,to:branch,item:'metal',quantity:2}).institution;
 assert.equal(s.goods.stocks.guild.metal,undefined);assert.deepEqual(s.goods.stocks[cargo.shipment],{metal:2});
 assert.equal(resolve(s,req(s,'deliver-freight',cargo.shipment+'-deliver','b'),'manager').result.reason,'access');
 managed('move','toAnnex');
 const outsider=structuredClone(s);outsider.actors.a.location='annex';assert.equal(resolve(outsider,req(outsider,'deliver-freight',cargo.shipment+'-deliver'),'player').result.reason,'freight-unavailable');
 managed('deliver-freight',cargo.shipment+'-deliver');
 const depot=s.organisations.guild.logistics.depots[branch];assert.deepEqual(s.goods.stocks[depot],{metal:2});assert.deepEqual(s.goods.stocks[cargo.shipment],{});
 const issue=record().controls.find(x=>x.intent==='issue-stock').targetId,store=record().controls.find(x=>x.intent==='store-stock').targetId;
 managed('issue-stock',issue,{depot:branch,item:'metal',quantity:1});assert.equal(s.goods.stocks.b.metal,1);assert.equal(s.goods.stocks[depot].metal,1);
 managed('store-stock',store,{depot:branch,item:'metal',quantity:1});assert.equal(s.goods.stocks.b.metal,undefined);assert.equal(s.goods.stocks[depot].metal,2);
 const back=managed('dispatch-freight',record().controls.find(x=>x.intent==='dispatch-freight').targetId,{from:branch,to:hq,item:'metal',quantity:1}).institution;
 managed('move','toYard');managed('deliver-freight',back.shipment+'-deliver');assert.equal(s.goods.stocks.guild.metal,1);assert.equal(s.goods.stocks[depot].metal,1);
 // A branch workshop must consume its own materials, not remote metal,
 // while paying its worker from the organisation's treasury.
 const localWork=author(s,{items:{plate:{name:'Metal plate',kind:'goods'}},recipes:{plate:{inputs:{metal:1},tools:{},outputs:{plate:1},failure:{scrap:1}}},targets:{branchPlate:{location:'annex',progress:0,goods:{kind:'craft',recipe:'plate',cost:0,seconds:5,dc:1,uses:3,institution:{id:'guild',wage:1}},affiliation:{id:'guild',roles:['leader'],standing:0}}}});
 assert.equal(localWork.result.status,'committed',JSON.stringify(localWork.result));s=localWork.state;managed('move','toAnnex');
 const balance=s.economy.balances.guild,worker=s.economy.balances.b;
 const plate=managed('craft','branchPlate');assert.equal(plate.success,true);assert.equal(plate.inventory.institution,'guild');assert.equal(plate.inventory.stockOwner,depot);assert.equal(s.goods.stocks[depot].plate,1);assert.equal(s.goods.stocks[depot].metal,undefined);assert.equal(s.goods.stocks.guild.metal,1);assert.equal(s.goods.stocks.guild.plate,undefined);assert.equal(s.economy.balances.guild,balance-1);assert.equal(s.economy.balances.b,worker+1);
 assert.equal(resolve(s,req(s,'craft','branchPlate','b'),'manager').result.reason,'materials-or-tools');
 // An independent carrier receives an offer, not an order. No stock or
 // wage changes until their own acceptance and actual delivery.
 managed('move','toYard');
 const offerTarget=record().controls.find(x=>x.intent==='offer-freight').targetId;
 const offer=managed('offer-freight',offerTarget,{from:hq,to:branch,item:'metal',quantity:1,courier:'a',wage:1}).institution;
 assert.equal(s.goods.stocks.guild.metal,1);
 const npcCourier=structuredClone(s);npcCourier.actors.a.controller='world';npcCourier.actors.a.agency=npc().agency;npcCourier.actors.a.agency.personality.ambition=0;npcCourier.actors.a.agency.personality.diligence=0;npcCourier.actors.a.agency.personality.caution=100;
 const acceptFreight=req(npcCourier,'accept-freight',offer.offer+'-accept-freight');
 assert.equal(resolve(s,acceptFreight,'gm').result.reason,'unauthorized');assert.equal(resolve(npcCourier,acceptFreight,'world').result.reason,'npc-autonomous');
 const freightAccepted=resolve(npcCourier,acceptFreight,'gm');assert.equal(freightAccepted.result.institution.kind,'accept-freight',JSON.stringify(freightAccepted.result));assert.equal(freightAccepted.state.organisations.guild.logistics.offers[offer.offer].status,'accepted');validate(freightAccepted.state);assert.deepEqual(resolve(freightAccepted.state,acceptFreight,'gm'),freightAccepted);
 const emptyStock=structuredClone(npcCourier);delete emptyStock.goods.stocks.guild.metal;assert.equal(resolve(emptyStock,acceptFreight,'gm').result.reason,'freight-unavailable');
 assert.equal(resolve(npcCourier,req(npcCourier,'decline-freight',offer.offer+'-decline-freight'),'gm').result.institution.status,'declined');
 const respond=(intent,target)=>{const q=req(s,intent,target),out=resolve(s,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;validate(s);assert.deepEqual(resolve(s,q,'player'),out);return out.result;};
 const refusal=respond('decline-freight',offer.offer+'-decline-freight');assert.equal(refusal.institution.status,'declined');assert.equal(s.goods.stocks.guild.metal,1);
 const next=managed('offer-freight',offerTarget,{from:hq,to:branch,item:'metal',quantity:1,courier:'a',wage:1}).institution;
 const before=s.economy.balances.a,treasury=s.economy.balances.guild;
 const hired=respond('accept-freight',next.offer+'-accept-freight').institution;assert.equal(s.goods.stocks.guild.metal,undefined);assert.equal(s.economy.balances.a,before);
 respond('move','toAnnex');
 // Exercise the same already-accepted shipment under remote autonomous
 // scheduling, leaving the ordinary player delivery test unchanged.
 const parallel=structuredClone(s);parallel.actors.a.controller='world';parallel.actors.a.agency=npc().agency;parallel.actors.a.agency.routine.nextAt=parallel.time;
 parallel.actors.b.location='yard';const q={...req(parallel,'wait','wait-60','b')};
 const concurrent=lockedGameplayOperation(parallel,q,'manager',{worldTurns:1}).state;
 assert.equal(concurrent.time,parallel.time+60);assert.equal(concurrent.organisations.guild.logistics.shipments[hired.shipment].status,'delivered');
 assert.equal(concurrent.goods.stocks[depot].metal,1);assert.deepEqual(concurrent.goods.stocks[hired.shipment],{});
 assert.equal(concurrent.economy.balances.a,before+1);assert.equal(concurrent.economy.balances.guild,treasury-1);
 const delivered=Object.values(concurrent.history).find(h=>h.result.revision>parallel.revision&&h.result.institution?.shipment===hired.shipment).result;
 assert.equal(delivered.concurrent.worldElapsed,0);validate(concurrent);
 respond('deliver-freight',hired.shipment+'-deliver');assert.equal(s.goods.stocks[depot].metal,1);assert.equal(s.economy.balances.a,before+1);assert.equal(s.economy.balances.guild,treasury-1);
 managed('move','toAnnex');
 const pending=managed('dispatch-freight',record().controls.find(x=>x.intent==='dispatch-freight').targetId,{from:branch,to:hq,item:'metal',quantity:1}).institution;
 managed('recover-freight',record().controls.find(x=>x.intent==='recover-freight').targetId,{shipment:pending.shipment});
 assert.equal(s.organisations.guild.logistics.shipments[pending.shipment].status,'recovered');assert.equal(s.goods.stocks[depot].metal,1);
 const config=record().controls.find(x=>x.intent==='configure-supply').targetId;
 const policy={from:branch,to:hq,item:'metal',desired:1,reserve:0,batch:1,courier:null,wage:0};
 managed('configure-supply',config,policy);
 assert.equal(inspectInstitutions({text:JSON.stringify(s)},s.campaignId,'manager','b').logistics.find(x=>x.organisation==='guild').supply[0].quantity,1);
 // Convert the existing test manager to the standard autonomous actor
 // fixture without creating any extra stock or replacing its career.
 s.actors.b.controller='world';s.actors.b.agency=npc().agency;s.actors.b.agency.routine.nextAt=s.time;validate(s);
 const goal=freightGoals(s,'b').find(x=>x.intent==='dispatch-freight');assert.ok(goal);assert.equal(goal.inputs.quantity,1);
 const turn=()=>{const q={...req(s,'npc-turn','b','b'),actorId:'b'},out=resolve(s,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));s=out.state;validate(s);assert.deepEqual(resolve(s,q,'world'),out);return out.result;};
 const auto=turn();assert.equal(auto.institution.kind,'dispatch-freight');assert.equal(s.goods.stocks[depot].metal,undefined);
 assert.ok(!freightGoals(s,'b').some(x=>x.intent==='dispatch-freight'));assert.ok(freightGoals(s,'b').some(x=>x.intent==='deliver-freight'));
 for(let i=0;i<3&&s.organisations.guild.logistics.shipments[auto.institution.shipment].status==='in-transit';i++){s.time=Math.max(s.time,s.actors.b.agency.routine.nextAt);turn();}
 assert.equal(s.organisations.guild.logistics.shipments[auto.institution.shipment].status,'delivered');assert.equal(s.goods.stocks.guild.metal,1);
 assert.ok(!freightGoals(s,'b').some(x=>x.intent==='dispatch-freight'));
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});


for(const measured of [false,true])test('guild replenishes its branch and treats with a single delivered '+(measured?'brewed lot':'fixed dose'),()=>{
 let {s,hq,branch}=officeFixture();
 const item=measured?'dose':'moonleaf-draught',input=measured?'herb':item;
 const specification=measured?{design:'restorative',minimumPotency:20}:{};
 const patient={...npc(),location:'annex',living:ordinaryHuman('Injured traveller')};
 const courier={...npc(),living:ordinaryHuman('Reluctant courier')};
 Object.assign(courier.agency.personality,{caution:100,ambition:0,diligence:0});
 patient.agency.routine.nextAt=s.time+86400;
 const work=goods=>({location:'yard',progress:0,affiliation:{id:'guild',roles:['leader']},
  goods:{cost:0,seconds:10,dc:0,uses:3,institution:{id:'guild',wage:0},...goods}});
 const d={entities:{pharmacy:{kind:'shop',name:'Apothecary',summary:'A finite local supply.',links:[]}},actors:{patient,courier},
  accounts:['pharmacy','patient','courier'],stocks:{pharmacy:{[input]:3},patient:{},courier:{}},items:{[item]:{name:'Restorative draught',kind:'medicine'}},
  professions:{alchemy:{skills:['preparation'],qualifications:['field-alchemy'],levels:[{cp:0,title:'Alchemist'}]}},
  targets:{purchase:work({kind:'buy',item:input,vendor:'pharmacy',price:2,quantity:1}),
   ward:{location:'annex',progress:0,affiliation:{id:'guild',roles:['member']},
    healthCare:{kind:'treat',patient:'patient',clinic:{healer:'a'},hp:20,cost:1,seconds:60,uses:2,consentWindow:600,consentSeconds:3,
     credential:{profession:'alchemy',qualification:'field-alchemy'},medicine:{item,amount:1,institution:'guild',...specification}}}}};
 if(measured){
  d.items.herb={name:'Medicinal herb',kind:'material',material:{grade:4,rarity:'uncommon',purity:100,condition:100,origin:'Guild garden',form:'herb',properties:{medicine:100},traits:[]}};
  d.recipes={restorative:{inputs:{herb:1},tools:{hammer:1},outputs:{dose:1},failure:{scrap:1},creation:{profession:'alchemy',skills:['preparation'],
   properties:{medicine:['herb']},challenge:50,medicine:{property:'medicine',divisor:3,maximum:40,seconds:30}}}};
  d.targets.brew=work({kind:'craft',recipe:'restorative',dc:8,cost:1});
 }
 const added=author(s,d);assert.equal(added.result.status,'committed',JSON.stringify(added.result));s=added.state;
 // Enough money and vendor stock for a redundant purchase if the first one is overlooked.
 s.economy.balances.guild=8;s.actors.patient.living.health.hp=45;
 s.actors.a.career={alchemy:{cp:0,skills:['preparation'],qualifications:['field-alchemy'],reputation:0}};
 if(measured)s.actors.b.career.alchemy={cp:0,skills:['preparation'],qualifications:[],reputation:0,mastery:{preparation:70}};
 s=step(s,'join','join');s=step(s,'move','toAnnex');
 const configure=guildRecord(s).controls.find(x=>x.intent==='configure-supply').targetId;
 const policy={from:hq,to:branch,item,desired:1,reserve:0,batch:1,courier:null,wage:0,...specification};
 s=manageAtOffice(s,'configure-supply',configure,policy).state;
 s.actors.b.controller='world';s.actors.b.agency=npc().agency;s.actors.b.agency.routine.nextAt=s.time;validate(s);
 const needs=n=>view(n,'b',n.actors.b.controller).medicalSupply??[];
 const buying=n=>needs(n).some(x=>x.option?.targetId==='purchase');
 const underfunded=structuredClone(s);underfunded.economy.balances.guild=1;
 assert.equal(buying(underfunded),false);assert.equal(nextNpcTurn(underfunded,'world'),null);
 const route=needs(s).find(x=>x.source==='route'&&x.item===item);
 assert.equal(route?.institution,'guild',JSON.stringify(needs(s)));assert.equal(route.missing,1);
 assert.equal(route.option.targetId,'purchase');assert.equal(route.option.item,input);
 const turn=()=>{
  s.time=Math.max(s.time,s.actors.b.agency.routine.nextAt);
  const q=nextNpcTurn(s,'world');assert.equal(q?.actorId,'b');
  const out=resolve(s,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));
  assert.deepEqual(resolve(out.state,q,'world'),out);s=decode(JSON.stringify(out.state),s.campaignId);return out.result;
 };
 const funds=s.economy.balances.guild;
 assert.equal(turn().npcAction.targetId,'purchase');assert.equal(s.economy.balances.guild,funds-2);
 assert.equal(s.goods.stocks.guild[input],1);assert.equal(buying(s),false);
 const lot=measured?turn().inventory.creation.item:item;
 if(measured){
  assert.notEqual(lot,item);
  // This batch suits the standing policy, but a stricter emergency
  // request must wait for a genuinely stronger brew.
  const need={institution:'guild',location:'annex',item,...specification,required:1,missing:1,emergency:true};
  const [ordinary]=medicalFreightNeeds(s,'guild','yard',[need]);
  assert.equal(ordinary.lot,lot);assert.equal(ordinary.quantity,1);
  const [critical]=medicalFreightNeeds(s,'guild','yard',[{...need,minimumPotency:39}]);
  assert.equal(critical.minimumPotency,39);assert.equal(critical.quantity,0);assert.equal(critical.shortage,1);
  assert.equal(critical.lot,undefined);assert.equal(critical.emergency,true);
 }
 assert.equal(s.goods.stocks.guild[lot],1);assert.equal(buying(s),false);
 s=step(s,'request-care','ward');reject(s,'treat','ward','medicine-stock');
 const demand=n=>(view(n,'a','player').medicalSupply??[]).find(x=>x.source==='ward'&&x.item===item);
 assert.equal(demand(s).missing,1);
 // A proposed job covers demand provisionally, but only an actual delivery can enable care.
 {
  const branchCase=structuredClone(s);branchCase.actors.b.controller='manager';delete branchCase.actors.b.agency;
  const target=guildRecord(branchCase).controls.find(x=>x.intent==='offer-freight').targetId;
  const pending=manageAtOffice(branchCase,'offer-freight',target,{from:hq,to:branch,item:lot,quantity:1,courier:'courier',wage:1}).state;
  assert.equal(demand(pending).pending,1);assert.equal(demand(pending).missing,0);assert.equal(buying(pending),false);
  reject(pending,'treat','ward','medicine-stock');
  const next=nextNpcTurn(pending,'world');assert.equal(next?.actorId,'courier');
  const refusal=resolve(pending,next,'world');assert.equal(refusal.result.institution.kind,'decline-freight');
  const refused=decode(JSON.stringify(refusal.state),s.campaignId);
  assert.equal(demand(refused).pending,0);assert.equal(demand(refused).missing,1);
  assert.equal(refused.goods.stocks.guild[lot],1);assert.equal(refused.economy.balances.guild,funds-2);
 }
 const dispatch=turn().institution;assert.equal(dispatch.kind,'dispatch-freight');
 const shipment=dispatch.shipment;
 assert.deepEqual(s.goods.stocks[shipment],{[lot]:1});assert.equal(s.goods.stocks.guild[lot],undefined);
 assert.equal(buying(s),false);assert.equal(demand(s).transit,1);assert.equal(demand(s).missing,0);
 turn();assert.equal(s.actors.b.location,'annex');reject(s,'treat','ward','medicine-stock');
 assert.equal(turn().institution.kind,'deliver-freight');
 const depot=s.organisations.guild.logistics.depots[branch];
 assert.deepEqual(s.goods.stocks[shipment],{});assert.deepEqual(s.goods.stocks[depot],{[lot]:1});assert.equal(demand(s),undefined);
 const q=req(s,'treat','ward'),treated=resolve(s,q,'player');
 assert.equal(treated.result.status,'committed',JSON.stringify(treated.result));
 const used=treated.result.health.medicineConsumed;
 assert.equal(used.owner,depot);assert.equal(used.item,lot);assert.equal(used.amount,1);
 if(measured)assert.ok(used.potency>=specification.minimumPotency);
 assert.deepEqual(resolve(treated.state,q,'player'),treated);
 s=decode(JSON.stringify(treated.state),s.campaignId);
 assert.deepEqual(s.goods.stocks[depot],{});assert.equal(s.goods.stocks.pharmacy[input],2);
 assert.equal(s.economy.balances.guild,funds-2);assert.equal(s.actors.patient.living.health.hp,65);
 assert.equal(s.actors.patient.agency.consents.length,0);
});

test('earned local noble recognition establishes a legal dynasty without fabricating hereditary power, property or consent',()=>{
 let s=setup();
 const royal={...npc(),living:ordinaryHuman('Royal registrar')};
 const charter={location:'yard',progress:0,organisation:{id:'crown',kind:'found',seconds:30,cost:0,uses:3,founding:{kind:'noble-house',knowledge:'fact-noble-charter',minimumCapital:4,fee:1,roles:{member:{title:'House member',rank:0,permissions:[]},head:{title:'Lord of the House',rank:2,permissions:['appoint','treasury','command']}},entryRole:'member',leaderRole:'head',recognition:{source:'guild',objective:'research',minimumStanding:10,legitimacy:['recognised']}}}};
 const definition={entities:{crown:{kind:'kingdom',name:'Crown',summary:'The lawful issuer of local noble charters.',links:[]},origin:{kind:'house',name:'Original family',summary:'Known ancestry.',links:[]}},actors:{royal,child:{...npc(),living:ordinaryHuman('Adult descendant'),knowledge:[]}},accounts:['crown','royal','child'],facts:{'fact-noble-charter':{entityId:'crown',text:'The Crown recognises a new house after documented institutional service.',kind:'fact',discovery:'narrative'},'fact-founder-genealogy':{entityId:'origin',text:'The founder has a documented genealogy.',kind:'fact',discovery:'narrative'},'fact-child-genealogy':{entityId:'origin',text:'The descendant has a documented genealogy.',kind:'fact',discovery:'narrative'}},organisations:{crown:{roles:{member:{title:'Subject',rank:0,permissions:[]},leader:{title:'Registrar',rank:2,permissions:['appoint','treasury']}},members:{royal:{role:'leader'}},entryRole:'member',open:false,objectives:{}}},families:{origin:{law:[]}},kinship:{a:{houses:['origin'],parents:[],birthOrder:1,legitimacy:'recognised',fact:'fact-founder-genealogy'},child:{houses:['origin'],parents:['a'],birthOrder:1,legitimacy:'recognised',fact:'fact-child-genealogy'}},targets:{nobleCharter:charter}};
 const registered=author(s,definition);assert.equal(registered.result.status,'committed',JSON.stringify(registered.result));s=registered.state;
 const reveal=resolve(s,{requestId:'learn-charter',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:['fact-noble-charter','fact-founder-genealogy']}},'gm');assert.equal(reveal.result.status,'committed');s=reveal.state;
 const inputs={founding:{name:'House Silver Lantern',capital:4,open:false}},preview=state=>inspectOrganisation({text:JSON.stringify(state)},state.campaignId,'player','a','nobleCharter','found',inputs);
 assert.equal(preview(s).reason,'noble-recognition');s=step(s,'join','join');s=step(s,'practice','task');assert.equal(preview(s).reason,'noble-recognition');s=step(s,'practice','task');
 const before=JSON.stringify(s),p=preview(s);assert.equal(p.ready,true,JSON.stringify(p));assert.equal(JSON.stringify(s),before);
 const q={...req(s,'found','nobleCharter'),inputs:p.inputs},out=resolve(s,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));const house=out.result.institution.house;s=out.state;validate(s);
 assert.equal(s.world.entities[house].kind,'noble-house');assert.equal(s.families[house].organisation,house);assert.deepEqual(s.families[house].law,[]);assert.deepEqual(s.families[house].succession,{descendantOf:'a',legitimacy:['recognised'],vacancy:'seniority'});
 assert.deepEqual(s.kinship.a.houses,['origin',house]);assert.deepEqual(s.kinship.child.houses,['origin']);assert.deepEqual(s.kinship.a.parents,[]);assert.deepEqual(s.actors.a.living.development,JSON.parse(before).actors.a.living.development);assert.equal(s.economy.balances.a,5);assert.equal(s.economy.balances.crown,1);assert.equal(s.economy.balances[house],4);assert.equal(s.organisations[house].members.child,undefined);assert.ok(view(s,'a','player').families.some(x=>x.id===house));assert.deepEqual(resolve(s,q,'player'),out);
 assert.equal(preview(s).reason,'noble-house-established');
 // The descendant independently accepts an ordinary local house admission.
 s.actors.child.controller='child-player';delete s.actors.child.agency;s.actors.child.knowledge.push('fact-child-genealogy','fact-'+house);validate(s);
 const join=act(s,'join',house+'-join','child','child-player');assert.equal(join.result.status,'committed',JSON.stringify(join.result));s=join.state;
 assert.equal(join.result.institution.house,house);assert.ok(s.kinship.child.houses.includes(house));assert.equal(s.organisations[house].members.child.role,'member');assert.deepEqual(s.actors.child.living.development,JSON.parse(before).actors.child.living.development);assert.equal(s.economy.balances.child,0);
 // Actual death creates a local succession opportunity without GM
 // authoring a successor or moving institutional assets into an estate.
 const preparation=author(s,{lifecycles:{a:{ageSeconds:946080000},child:{ageSeconds:630720000}},targets:{fatalTrial:{location:'yard',progress:0,physical:{onSuccess:{damage:100,fatal:true},onFailure:{damage:100,fatal:true}}}}});
 assert.equal(preparation.result.status,'committed',JSON.stringify(preparation.result));s=preparation.state;
 const death=act(s,'practice','fatalTrial');assert.equal(death.result.status,'committed',JSON.stringify(death.result));s=death.state;validate(s);
 assert.ok(s.lifecycles.a.death);assert.equal(s.organisations[house].members.a.role,'head');assert.equal(s.organisations[house].members.child.role,'member');
 const options=inspectInstitutions({text:JSON.stringify(s)},s.campaignId,'child-player','child').institutionalOptions;
 const claim=options.find(x=>x.intent==='accept-succession'&&x.organisation===house);assert.ok(claim,JSON.stringify(options));
 assert.equal(claim.predecessor,'a');const q2=req(s,'accept-succession',claim.targetId,'child'),inherited=resolve(s,q2,'child-player');assert.equal(inherited.result.status,'committed',JSON.stringify(inherited.result));s=inherited.state;validate(s);
 assert.equal(s.organisations[house].members.child.role,'head');assert.equal(s.organisations[house].members.a.role,'member');assert.equal(s.economy.balances[house],4);assert.equal(s.economy.balances.a,5);assert.equal(s.economy.balances.child,0);assert.deepEqual(resolve(s,q2,'child-player'),inherited);
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});


for(const copper of [false,true])test('institutional property purchase transfers the original fixed facility exactly once with treasury settlement and preserved provenance'+(copper?' (gold-scale funding)':''),()=>{
 let s=commissionFixture();const capital=copper?20000:5,price=copper?15000:3;if(copper){s.economy.currencyUnit='copper';s.economy.balances.a=capital;}s.actors.b.attribute=100;s.actors.b.controller='manager';delete s.actors.b.agency;
 const def={profession:'smith',skills:['forging'],challenge:30,properties:{hardness:['metal']},facility:{access:'private',durability:{property:'hardness',divisor:1,wear:1},production:{property:'hardness',divisor:1}}};
 const control=(org,kind)=>({location:'yard',progress:0,organisation:{id:org,kind,variable:true,seconds:3,cost:0,uses:10}});
 const reg=author(s,{facts:{'fact-premises-charter':{entityId:'guild',text:'Local commercial charter.',kind:'fact',discovery:'narrative'}},items:{hall:{name:'Guild hall',kind:'building'}},recipes:{hall:{inputs:{metal:1},tools:{hammer:1},outputs:{hall:1},failure:{scrap:1},creation:def}},targets:{buildHall:{location:'yard',progress:0,goods:{kind:'craft',recipe:'hall',cost:0,seconds:5,dc:1,uses:1,institution:{id:'guild',wage:0}},affiliation:{id:'guild',roles:['leader'],standing:0}},listHall:control('guild','premises-sale'),charter:{location:'yard',progress:0,organisation:{id:'guild',kind:'found',seconds:3,cost:0,uses:1,founding:{kind:'company',knowledge:'fact-premises-charter',minimumCapital:5,fee:0,roles:{member:{title:'Member',rank:0,permissions:[]},leader:{title:'Director',rank:2,permissions:['appoint','treasury']}},entryRole:'member',leaderRole:'leader'}}}}});
 assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;
 s.actors.a.knowledge.push('fact-premises-charter');
 const perform=(intent,targetId,inputs,actor='a',principal='player')=>{const q={...req(s,intent,targetId,actor),...(inputs?{inputs}:{})},out=resolve(s,q,principal);assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);s=out.state;validate(s);assert.deepEqual(resolve(s,q,principal),out);return out.result;};
 const buyer=perform('found','charter',{founding:{name:'Independent company',capital,open:false}}).institution.id;
 const item=perform('craft','buildHall',undefined,'b','manager').inventory.creation.item,original=structuredClone(s.goods.items[item].creationRecord);
 const district={location:'yard',founder:'guild',resident:100,displaced:0,productivity:40,infrastructure:100};
 const priorProduction=dailyCivilian(district,s).production;assert.ok(priorProduction>dailyCivilian({...district,founder:buyer},s).production);
 const buy=buyer+'-acquire-premises';
 const quote=price=>resolve(s,{...req(s,'acquire-premises',buy),inputs:{facility:item,price}},'player');
 assert.equal(quote(price).result.reason,'premises-unavailable');
 perform('premises-sale','listHall',{facility:item,price},'b','manager');
 assert.equal(quote(price-1).result.reason,'premises-unavailable');
 if(copper){perform('allocate-military',buyer+'-allocate-military',{amount:6000});assert.equal(quote(price).result.reason,'funds');perform('release-military',buyer+'-release-military',{amount:6000});}
 const prior=s.economy.balances.guild;
 perform('acquire-premises',buy,{facility:item,price});
 assert.equal(s.economy.balances[buyer],capital-price);assert.equal(s.economy.balances.guild,prior+price);assert.deepEqual(s.goods.items[item].creationRecord,original);assert.equal(s.goods.items[item].facilityTitle.owner,buyer);assert.equal(s.goods.items[item].facilitySale,undefined);assert.equal(quote(price).result.reason,'premises-unavailable');assert.equal(dailyCivilian({...district,founder:buyer},s).production,priorProduction);assert.ok(dailyCivilian(district,s).production<priorProduction);
 perform('establish-office',buyer+'-establish-office',{facility:item,name:'Company headquarters',office:'headquarters'});
 assert.equal(s.organisations[buyer].offices[item].location,'yard');assert.equal(s.goods.stocks[buyer][item],undefined);assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});

test('administration scene exposes real authorized treasury actions and removes them when funds are exhausted',()=>{
 let s=joined();s=step(s,'contribute','gift');
 const scene=state=>inspectScene({text:JSON.stringify(state)},state.campaignId,'player','a',{scene:'administration'});
 assert.ok(!scene(s).options.some(x=>x.targetId==='pay'));
 assert.ok(!scene(s).options.some(x=>x.targetId==='appoint'));
 const appointed=turn(s,'appoint','appoint');assert.equal(appointed.result.status,'committed');s=appointed.state;
 const before=JSON.stringify(s),visible=scene(s),pay=visible.options.find(x=>x.targetId==='pay'&&x.intent==='withdraw');assert.ok(pay);
 assert.equal(visible.administration.management.find(x=>x.id==='guild').coins,4);
 const orders=visible.status.windows.find(w=>w.kind==='administrative-orders');assert.ok(orders.options.some(x=>x.targetId==='pay'&&x.intent==='withdraw'));assert.ok(!orders.options.some(x=>x.targetId==='appoint'));
 assert.ok(!scene(joined()).status.windows.find(w=>w.kind==='administrative-orders')?.options.some(x=>x.targetId==='pay'));
 assert.equal(JSON.stringify(s),before);
 const request=req(s,pay.intent,pay.targetId),paid=lockedGameplayOperation(s,request,'player',{worldTurns:0});assert.equal(paid.result.status,'committed',JSON.stringify(paid.result));assert.equal(paid.state.economy.balances.guild,1);assert.equal(paid.state.economy.balances.a,9);
 assert.ok(!scene(paid.state).options.some(x=>x.targetId==='pay'));
 assert.ok(!scene(paid.state).status.windows.find(w=>w.kind==='administrative-orders')?.options.some(x=>x.targetId==='pay'));
 assert.equal(scene(paid.state).administration.management.find(x=>x.id==='guild').coins,1);
 assert.deepEqual(lockedGameplayOperation(paid.state,request,'player',{worldTurns:0}),paid);validate(paid.state);
});

test('strategic leaders independently perform disclosed funded institutional duties and stop at completion',()=>{
 let s=setup();
 const foundation=author(s,{facts:{'fact-guild':{entityId:'guild',kind:'fact',text:'The guild is researching the old ruins.',discovery:'narrative'}},professions:{scribe:{skills:[],qualifications:[],levels:[{cp:0,title:'Scribe'}]}},targets:{researchDuty:{location:'yard',progress:0,profession:{kind:'work',profession:'scribe',minimumCP:0,cost:1,seconds:5,dc:1,cp:2,uses:5,requiresSkills:[],requiresQualifications:[],wage:2,fee:0,employer:'guild',reputation:1},affiliation:{id:'guild',roles:['leader'],objective:'research',progress:1,standing:5}}}});
 assert.equal(foundation.result.status,'committed',JSON.stringify(foundation.result));s=foundation.state;
 s.actors.b.agency.politicalStrategy=true;s.economy.balances.guild=4;validate(s);
 const choose=state=>nextNpcTurn(state,'world');
 assert.equal(choose(s),null);
 s.actors.b.knowledge.push('fact-guild');validate(s);
 const poor=structuredClone(s);poor.economy.balances.guild=1;assert.equal(choose(poor),null);
 const off=structuredClone(s);off.actors.b.agency.politicalStrategy=false;assert.equal(choose(off),null);
 const before=JSON.stringify(s),request=choose(s);assert.ok(request);assert.equal(JSON.stringify(s),before);
 let r=resolve(s,request,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.npcAction.targetId,'researchDuty');assert.equal(r.result.success,true);assert.equal(r.state.organisations.guild.objectives.research.progress,1);assert.equal(r.state.economy.balances.guild,2);assert.equal(r.state.economy.balances.b,2);assert.deepEqual(resolve(r.state,request,'world'),r);validate(r.state);
 s=r.state;s.time=Math.max(s.time,s.actors.b.agency.routine.nextAt);
 const next=choose(s);assert.ok(next);r=resolve(s,next,'world');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.result.affiliation.complete,true);assert.equal(r.state.organisations.guild.objectives.research.progress,2);assert.equal(r.state.economy.balances.guild,0);assert.equal(r.state.economy.balances.b,4);assert.deepEqual(r.state.actors.b.agency.goals,[]);assert.equal(r.state.actors.b.career.scribe.cp,0);assert.equal(r.state.actors.b.career.scribe.reputation,2);validate(r.state);
 s=r.state;s.economy.balances.guild=4;s.time=Math.max(s.time,s.actors.b.agency.routine.nextAt);assert.equal(choose(s),null);
});

import {martialProductionFoundation,martialWorldLaw} from './world-martial-law.mjs';
import {nativeProgressionOptions} from './engine.mjs';
test('disclosed institutional instruction permits a new member to earn native entry through the ordinary action',()=>{
 let s=fixture('institutional-native-entry');s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Student');s.actors.a.attribute=50;
 const d=definition(),fact='fact-guild-training';d.organisations.guild.entryFact=fact;d.facts={[fact]:{entityId:'guild',text:'The guild teaches physical conditioning to members.',kind:'fact',discovery:'narrative'}};
 d.targets['first-conditioning']={location:'yard',progress:0,martial:{law:martialWorldLaw,kind:'condition',subject:'flesh',effort:2,seconds:3,cost:1,dc:1,vitalCost:0},affiliation:{id:'guild',roles:['member'],standing:1}};
 const r=author(s,{...d,...martialProductionFoundation()});assert.equal(r.result.status,'committed',JSON.stringify(r.result));s=r.state;
 const options=()=>nativeProgressionOptions(s,'a','player').filter(x=>x.targetId==='first-conditioning');assert.equal(options().length,0);
 const reveal=resolve(s,{requestId:'read-charter',campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent:'gm-reveal',inputs:{actorId:'a',facts:[fact]}},'gm');assert.equal(reveal.result.status,'committed');s=reveal.state;
 assert.equal(options().length,0);const blocked=act(s,'cultivate-martial','first-conditioning');assert.equal(blocked.result.status,'rejected');assert.equal(blocked.state,s);assert.equal(s.martial?.a,undefined);
 s=step(s,'join','join');const before=JSON.stringify(s);assert.equal(options().length,1);assert.equal(JSON.stringify(s),before);
 const q=req(s,'cultivate-martial','first-conditioning'),out=resolve(s,q,'player');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.result.nativeEnrollment.discipline,'martial');assert.equal(out.state.actors.a.mana,s.actors.a.mana-1);assert.equal(out.state.organisations.guild.members.a.standing,1);assert.ok(out.state.martial.a.training.flesh>0);assert.equal(out.state.martial.a.awake,false);assert.deepEqual(resolve(out.state,q,'player'),out);
});


test('independent workshop manufactures for a finite solvent commercial outlet while preserving reserves',()=>{
 let s=commissionFixture();s.actors.b.attribute=100;s.actors.b.agency.goals=[];s.economy.balances.guild=10;
 const f='fact-workshop-outlet',vendor='local-dealer',product='trade-fitting';const goods=(kind,extra)=>({location:'yard',progress:0,goods:{kind,cost:0,seconds:3,dc:0,uses:2,institution:{id:'guild',wage:0},...extra},affiliation:{id:'guild',roles:['leader'],standing:0}});
 const reg=author(s,{entities:{[vendor]:{kind:'market',name:'Local dealer',summary:'A buyer of fittings.',links:[]}},facts:{[f]:{entityId:vendor,kind:'fact',discovery:'narrative',text:'The dealer offers a finite contract for two fittings.'}},accounts:[vendor],accountEndowments:{[vendor]:{coins:10,fact:f}},stocks:{[vendor]:{}},items:{[product]:{name:'Trade fitting',kind:'goods'}},recipes:{fitting:{inputs:{metal:1},tools:{hammer:1},outputs:{[product]:1},failure:{}}},targets:{makeFitting:goods('craft',{recipe:'fitting',dc:1,uses:4,institution:{id:'guild',wage:1}}),sellFitting:goods('sell',{vendor,item:product,quantity:1,price:5})}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;s.actors.b.knowledge.push(f);s.organisations.guild.livelihood={coinReserve:2,stock:{[product]:1,metal:1},opportunities:{makeFitting:f,sellFitting:f},sales:['sellFitting']};validate(s);
 const step=(expected)=>{s.time=Math.max(s.time,s.actors.b.agency.routine.nextAt);const q=nextNpcTurn(s,'world');assert.ok(q);const out=resolve(s,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true);assert.equal(out.result.npcAction.targetId,expected);assert.deepEqual(resolve(out.state,q,'world').result,out.result);s=out.state;validate(s);};
 step('makeFitting');step('makeFitting');assert.equal(s.goods.stocks.guild[product],2);step('sellFitting');assert.equal(s.goods.stocks.guild[product],1);step('makeFitting');step('sellFitting');assert.equal(s.goods.stocks.guild[product],1);assert.equal(s.goods.stocks.guild.metal,1);assert.equal(s.goods.stocks[vendor][product],2);assert.equal(s.economy.balances.guild,17);assert.equal(s.economy.balances.b,3);assert.equal(s.economy.balances[vendor],0);assert.equal(s.targets.sellFitting.goods.uses,0);assert.ok(!livelihoodGoals(s,'b').some(g=>['makeFitting','sellFitting'].includes(g.targetId)));s.time=Math.max(s.time,s.actors.b.agency.routine.nextAt);assert.equal(nextNpcTurn(s,'world'),null);
});


test('institutional construction plans establish real offices and configure physical branch supply independently',()=>{
 let s=commissionFixture();s.actors.b.attribute=100;s.actors.b.agency.goals=[];s.economy.balances.guild=20;
 const build=location=>({location,progress:0,goods:{kind:'craft',recipe:'plannedHall',cost:0,seconds:5,dc:1,uses:2,institution:{id:'guild',wage:1}},affiliation:{id:'guild',roles:['leader'],standing:0}}),control=location=>({location,progress:0,organisation:{id:'guild',kind:'establish-office',variable:true,seconds:3,cost:0,uses:1}});
 const reg=author(s,{items:{plannedHall:{name:'Planned workshop',kind:'building'}},recipes:{plannedHall:{inputs:{metal:1},tools:{hammer:1},outputs:{plannedHall:1},failure:{scrap:1},creation:{profession:'smith',skills:['forging'],challenge:30,properties:{hardness:['metal']},facility:{access:'private',durability:{property:'hardness',divisor:1,wear:1}}}}},targets:{buildPlannedHQ:build('yard'),buildPlannedBranch:build('annex'),openPlannedHQ:control('yard'),openPlannedBranch:control('annex'),planToAnnex:{location:'yard',progress:0,travel:{to:'annex',cost:0,seconds:10}},planToYard:{location:'annex',progress:0,travel:{to:'yard',cost:0,seconds:10}}}});assert.equal(reg.result.status,'committed',JSON.stringify(reg.result));s=reg.state;s.organisations.guild.livelihood={coinReserve:2,stock:{plannedHall:1},opportunities:{buildPlannedHQ:'notice',buildPlannedBranch:'notice'},premises:{buildPlannedHQ:{control:'openPlannedHQ',name:'Main works',office:'headquarters'},buildPlannedBranch:{control:'openPlannedBranch',name:'Annex works',office:'branch',supply:[{item:'metal',desired:1,reserve:1,batch:1}]}}};validate(s);
 const seen=[];for(let i=0;i<12&&!Object.values(s.organisations.guild.logistics?.shipments??{}).some(x=>x.status==='delivered');i++){s.time=Math.max(s.time,s.actors.b.agency.routine.nextAt);const q=nextNpcTurn(s,'world');assert.ok(q,JSON.stringify(seen));const out=resolve(s,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));assert.equal(out.result.success,true,JSON.stringify(out.result));assert.deepEqual(resolve(out.state,q,'world').result,out.result);seen.push(out.result.npcAction.targetId);s=out.state;validate(s);}
 const offices=Object.entries(s.organisations.guild.offices),hq=offices.find(([,x])=>x.office==='headquarters')[0],branch=offices.find(([,x])=>x.office==='branch')[0],depot=s.organisations.guild.logistics.depots[branch];assert.equal(s.goods.items[hq].creationRecord.facility.target,'buildPlannedHQ');assert.equal(s.goods.items[branch].creationRecord.facility.target,'buildPlannedBranch');assert.equal(s.goods.stocks.guild.metal,1);assert.equal(s.goods.stocks[depot].metal,1);assert.equal(s.economy.balances.guild,18);assert.equal(s.economy.balances.b,2);assert.equal(Object.keys(s.organisations.guild.logistics.supply).length,1);assert.equal(seen.filter(x=>x==='buildPlannedHQ').length,1);assert.equal(seen.filter(x=>x==='buildPlannedBranch').length,1);validate(s);
});

test('DA-03 authorised military allocation removes general cash, rejects overdraft and replays once',()=>{
 let s=joined();s=turn(s,'appoint','appoint').state;s.economy.balances.guild=100;
 s.targets.allocate=target('allocate-military',{variable:true});s.targets.release=target('release-military',{variable:true});
 const q={...req(s,'allocate-military','allocate'),inputs:{amount:80}},o=resolve(s,q,'player');assert.equal(o.result.status,'committed',JSON.stringify(o.result));assert.equal(o.state.economy.balances.guild,20);assert.equal(o.state.economy.militaryFunds.guild,80);assert.deepEqual(resolve(o.state,q,'player').result,o.result);s=o.state;
 assert.equal(resolve(s,{...req(s,'allocate-military','allocate'),inputs:{amount:21}},'player').result.reason,'funds');
 const r=resolve(s,{...req(s,'release-military','release'),inputs:{amount:25}},'player');assert.equal(r.result.status,'committed',JSON.stringify(r.result));assert.equal(r.state.economy.balances.guild,45);assert.equal(r.state.economy.militaryFunds.guild,55);validate(r.state);
});

test('consenting casualties can raise a branch order while a source ward keeps its dose and the standing reserve',()=>{
 let {s,hq,branch}=officeFixture();
 const item='moonleaf-draught',prospect=location=>{
  const a={...npc(),location};a.agency.routine.nextAt=s.time+86400;a.living.health.hp=40;return a;
 };
 const alchemy={cp:0,skills:['preparation'],qualifications:['field-alchemy'],reputation:0};
 const ward=(patient,healer='a')=>({location:healer==='a'?'annex':'yard',progress:0,affiliation:{id:'guild',roles:['member','leader']},
  healthCare:{kind:'treat',patient,clinic:{healer,ward:'infirmary',beds:1,observation:30},hp:20,cost:1,seconds:60,uses:1,
   consentWindow:1800,consentSeconds:3,credential:{profession:'alchemy',qualification:'field-alchemy'},medicine:{item,amount:1,institution:'guild'}}});
 const added=author(s,{items:{[item]:{kind:'medicine',name:'Moonleaf draught'}},
  entities:{shop:{kind:'shop',name:'Garden',summary:'The guild purchases medicine here.',links:[]}},
  actors:{local:prospect('yard'),minor:prospect('annex'),critical:prospect('annex'),porter:prospect('yard')},
  accounts:['shop','local','minor','critical','porter'],stocks:{shop:{[item]:5},local:{},minor:{},critical:{},porter:{}},
  professions:{alchemy:{skills:['preparation'],qualifications:['field-alchemy'],levels:[{cp:0,title:'Alchemist'}]}},
  targets:{localAid:ward('local','b'),minorAid:ward('minor'),criticalAid:ward('critical'),
   collapse:{location:'annex',progress:0,physical:{onSuccess:{damage:50},onFailure:{damage:50}}},
   purchase:{location:'yard',progress:0,affiliation:{id:'guild',roles:['leader']},
    goods:{kind:'buy',vendor:'shop',item,price:1,quantity:1,seconds:3,cost:0,dc:0,uses:5,institution:{id:'guild',wage:0}}}}});
 assert.equal(added.result.status,'committed',JSON.stringify(added.result));s=added.state;
 s.actors.a.career={alchemy};s.actors.b.career.alchemy=structuredClone(alchemy);
 s=step(s,'join','join');s=step(s,'move','toAnnex');
 s.economy.balances.guild=5;
 const manage=(...args)=>{s=manageAtOffice(s,...args).state;};
 const control=guildRecord(s).controls.find(x=>x.intent==='configure-supply').targetId;
 const policy={from:hq,to:branch,item,desired:1,batch:4,reserve:1,courier:null,wage:0};
 manage('configure-supply',control,policy);
 for(let i=0;i<3;i++)manage('buy','purchase');
 manage('request-care','localAid');
 const route=()=>view(s,'b','manager').medicalSupply?.find(x=>x.source==='route');
 assert.equal(route(),undefined);
 s=step(s,'request-care','minorAid');assert.equal(route(),undefined);
 s=step(s,'request-care','criticalAid');
 // Both patients agreed while conscious. Only the second then falls.
 s.actors.critical.agency.goals=[goal('practice','collapse')];s.actors.critical.agency.routine.nextAt=s.time;
 const fall=resolve(s,nextNpcTurn(s,'world'),'world');
 assert.equal(fall.result.npcAction?.targetId,'collapse');s=fall.state;
 assert.equal(s.actors.critical.living.health.hp,0);
 const request=route();
 assert.deepEqual([request?.required,request?.onHand,request?.missing,request?.option?.targetId],[4,3,1,'purchase']);
 assert.ok(!JSON.stringify(request).includes('criticalAid'));
 const stopped=structuredClone(s);
 const closed=manageAtOffice(stopped,'configure-supply',control,{...policy,desired:0}).state;
 assert.equal(view(closed,'b','manager').medicalSupply?.some(x=>x.source==='route')??false,false);
 manage('buy','purchase');assert.equal(route(),undefined);
 // If a pending offer conflicts with demand at home, an independent
 // courier can decline it before custody or pay changes hands.
 {
  const control=guildRecord(s).controls.find(x=>x.intent==='offer-freight').targetId;
  const offered=manageAtOffice(s,'offer-freight',control,{from:hq,to:branch,item,quantity:3,courier:'porter',wage:1}).state;
  assert.ok(freightGoals(offered,'porter').some(x=>x.intent==='accept-freight'));
  offered.actors.porter.agency.routine.nextAt=offered.time;
  const refuse=resolve(offered,nextNpcTurn(offered,'world'),'world');
  assert.equal(refuse.result.institution.kind,'decline-freight');
  assert.equal(refuse.state.goods.stocks.guild[item],4);assert.equal(refuse.state.economy.balances.guild,1);
 }
 s.actors.b.controller='world';s.actors.b.agency=npc().agency;s.actors.b.agency.routine={interval:3600,nextAt:s.time+3600};
 // Standing orders alone would move only one. The source ward and the
 // standing reserve leave exactly two for the approved emergency route.
 const report=(location,required,missing,emergency)=>({institution:'guild',location,item,required,missing,emergency});
 const pressure=[report('yard',1,0,false),report('annex',2,2,true)];
 const dispatch=(n,x)=>freightGoals(n,'b',x).find(g=>g.intent==='dispatch-freight');
 assert.equal(dispatch(s,[]).inputs.quantity,1);
 const urgent=dispatch(s,pressure);assert.equal(urgent.inputs.quantity,2);assert.equal(urgent.emergency,true);
 assert.equal(dispatch(s,[...pressure.slice(0,1),report('annex',9,9,true)]).inputs.quantity,2);
 assert.equal(dispatch(s,[{...pressure[1],institution:'unrelated'}]).inputs.quantity,1);
 const turn=()=>{
  assert.ok(s.time<s.actors.b.agency.routine.nextAt);
  const q=nextNpcTurn(s,'world');assert.equal(q?.actorId,'b');
  const out=resolve(s,q,'world');assert.equal(out.result.status,'committed',JSON.stringify(out.result));
  assert.deepEqual(resolve(out.state,q,'world'),out);s=decode(JSON.stringify(out.state),s.campaignId);return out.result;
 };
 const expired=structuredClone(s);
 expired.time=expired.actors.critical.agency.consents[0].expiresAt;
 assert.equal(nextNpcTurn(expired,'world'),null);
 const sent=turn().institution;
 assert.equal(sent.kind,'dispatch-freight');assert.equal(sent.quantity,2);
 assert.equal(s.goods.stocks.guild[item],2);assert.equal(s.economy.balances.guild,1);
 const underway=[pressure[0],report('annex',2,0,true)];
 assert.equal(medicalFreightNeeds(s,'guild','yard',underway)[0].shortage,0);
 assert.equal(freightGoals(s,'b',underway).find(x=>x.intent==='deliver-freight').emergency,true);
 assert.equal(view(s,'b','world').medicalSupply?.some(x=>x.source==='route')??false,false);
 const wait=view(s,'a','player').medicalSupply.find(x=>x.source==='ward');
 assert.deepEqual([wait.required,wait.transit,wait.missing],[2,2,0]);
 reject(s,'treat','criticalAid','medicine-stock');
 turn();assert.equal(s.actors.b.location,'annex');
 assert.equal(turn().institution.kind,'deliver-freight');
 const depot=s.organisations.guild.logistics.depots[branch];
 assert.equal(s.goods.stocks[depot][item],2);
 s=step(s,'treat','criticalAid');assert.equal(s.actors.critical.living.health.hp,20);
 reject(s,'treat','minorAid','ward-full');assert.equal(s.goods.stocks[depot][item],1);
 s=step(s,'wait','wait-30');s=step(s,'treat','minorAid');
 assert.equal(s.actors.minor.living.health.hp,60);assert.deepEqual(s.goods.stocks[depot],{});
 assert.equal(s.goods.stocks.guild[item],2);assert.equal(s.goods.stocks.shop[item],1);
 assert.equal(Object.values(s.organisations.guild.logistics.supply)[0].desired,1);
 assert.deepEqual(decode(JSON.stringify(s),s.campaignId),s);
});
