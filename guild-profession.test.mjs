import test from 'node:test';
import assert from 'node:assert/strict';
import {currentFixture,resolve,validate,nextNpcTurn} from './engine.mjs';
import {emptyWorld} from './world-registry.mjs';
import {ordinaryHuman} from './living-actor.mjs';
import {organisationAdministration,recruitmentGoals} from './organisations.mjs';
import {decode} from './cloud-adapter.mjs';

const standard=recognition=>({profession:'smith',recognition});
const proven=standard({recognitions:['tested']});
const control=(kind,extra={})=>({location:'yard',progress:0,organisation:{id:'guild',kind,seconds:3,cost:0,uses:10,...extra}});
const political=(kind,extra={})=>({location:'yard',progress:0,political:{org:'guild',kind,seconds:3,cost:0,uses:3,...extra}});
const job=(kind,extra={},affiliation)=>({location:'yard',progress:0,...(affiliation?{affiliation:{id:'guild',...affiliation}}:{}),
 profession:{kind,profession:'smith',cost:0,seconds:10,dc:1,uses:5,requiresSkills:[],requiresQualifications:[],wage:0,fee:0,employer:'guild',reputation:1,...extra}});
function definition(){
 const b={controller:'world',location:'yard',mana:100,attribute:50,proficiency:2,knowledge:['fact-practice','fact-applicant'],living:ordinaryHuman('Tala'),
  agency:{personality:{ambition:50,diligence:80,caution:20,compassion:50,sociability:20},relationships:{},goals:[],memory:[],consents:[],shareable:[],carePolicy:'open',routine:{interval:5,nextAt:0}}};
 const roles={member:{title:'Assistant',rank:0,permissions:[]},smith:{title:'Smith',rank:1,permissions:[],standard:proven},
  leader:{title:'Master',rank:3,permissions:['appoint','treasury'],standard:standard({reputation:3})}};
 return {
  entities:{guild:{kind:'guild',name:'Forge Guild',summary:'A metalworkers guild.',links:[]},
   master:{kind:'person',name:'Tala',summary:'A master smith.',links:[{kind:'actor',id:'b'}]},
   applicant:{kind:'person',name:'Ari',summary:'A visitor.',links:[{kind:'actor',id:'a'}]}},
  actors:{b},lifecycles:{b:{ageSeconds:1000}},accounts:['a','guild','b'],stocks:{guild:{}},
  facts:{'fact-practice':{entityId:'master',text:'Tala has a long career at the forge.',kind:'fact',discovery:'narrative'},
   'fact-applicant':{entityId:'applicant',text:'Ari is seeking work.',kind:'fact',discovery:'narrative'},
   'fact-charter':{entityId:'guild',text:'The guild charters new workshops.',kind:'fact',discovery:'narrative'}},
  backgrounds:{b:{events:[{fact:'fact-practice',ageSeconds:100}],careers:{smith:{fact:'fact-practice',record:{skills:['temper'],qualifications:[],reputation:3}}},proofs:[]}},
  professions:{smith:{skills:['temper'],qualifications:['licence'],recognitions:{tested:{title:'Trial Smith',recognition:{demonstrations:['trial'],reputation:2}}}}},
  organisations:{guild:{entryRole:'member',open:true,roles,members:{b:{role:'leader'}},objectives:{}}},
  targets:{
   charter:control('found',{founding:{kind:'guild',knowledge:'fact-charter',minimumCapital:5,fee:1,roles,entryRole:'member',leaderRole:'leader'}}),
   join:control('join'),leave:control('leave'),appoint:control('appoint',{variable:true}),create:control('create-role',{variable:true}),invite:control('invite-member',{variable:true}),
   nominate:political('nominate-successor',{incoming:'a',fallback:'member'}),accept:political('accept-succession'),
   learn:job('apprentice',{skill:'temper'}),trial:job('work',{requiresSkills:['temper']}),loss:job('work',{reputation:-1}),
   exam:job('qualify',{requiresSkills:['temper'],qualification:'licence'}),
   shift:job('work',{requiresSkills:['temper'],wage:2},{roles:['member'],standing:3}),
   inspect:job('work',{requiresSkills:['temper']},{roles:['member'],minimumStanding:3}),
   post:job('work',{requiresQualifications:['licence'],minimumReputation:3,wage:3,premium:{recognition:{recognitions:['tested']},bonus:2}},{roles:['smith'],standing:1})
  }
 };
}
function run(s,intent,targetId,inputs,actorId='a'){
 const q={requestId:actorId+'-'+s.revision+'-'+intent,campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,intent,
  ...(targetId?{actorId,targetId}:{}),...(inputs?{inputs}:{})};
 return resolve(s,q,targetId?s.actors[actorId].controller:'gm');
}
function committed(out){
 assert.equal(out.result.status,'committed',JSON.stringify(out.result));
 assert.notEqual(out.result.success,false);
 return out.state;
}
const step=(...args)=>committed(run(...args));
function blocked(reason,s,...args){
 const before=JSON.stringify(s),out=run(s,...args);
 assert.equal(out.result.reason,reason,JSON.stringify(out.result));assert.equal(out.state,s);assert.equal(JSON.stringify(s),before);
}
function initial(){
 const s=currentFixture();s.world=emptyWorld('gm');s.actors.a.living=ordinaryHuman('Ari');s.actors.a.attribute=50;return s;
}
function setup(inputs=definition(),autonomous=false){
 const s=step(initial(),'gm-register',null,inputs);s.economy.balances.a=12;s.economy.balances.guild=10;
 if(!autonomous){s.actors.b.controller='manager';delete s.actors.b.agency;}
 return s;
}
const trained=s=>step(s,'apprentice','learn');
const tested=s=>step(trained(s),'work','trial');
const qualified=s=>step(tested(s),'qualify','exam');

test('entry needs both the licence and the applicant’s successful trial, with no automatic expulsion',()=>{
 const d=definition();
 Object.assign(d.organisations.guild.roles.member,{credential:{profession:'smith',qualification:'licence'},standard:proven});
 let s=trained(setup(d));
 blocked('professional-capability',step(s,'work','trial'),'join','join');
 s=step(s,'qualify','exam');blocked('professional-recognition',s,'join','join');
 s=step(step(s,'work','trial'),'join','join');
 s=step(step(s,'work','loss'),'work','loss');
 assert.equal(decode(JSON.stringify(s),s.campaignId).organisations.guild.members.a.role,'member');
 blocked('professional-recognition',step(s,'leave','leave'),'join','join');
});

test('ordinary trainee admission, a paid shift and a standing-gated demonstration lead to a real appointment',()=>{
 const trainee={role:'member',subject:'a',bonus:0};
 const offer=run(setup(),'invite-member','invite',trainee,'b');
 let s=step(committed(offer),'accept-recruitment',offer.result.institution.offer+'-accept-recruitment');
 const base={title:'Inspector',rank:2,permissions:[]},create=st=>({role:'inspector',definition:{...base,standard:st}});
 for(const bad of [standard({recognitions:['unknown']}),standard({cp:2}),standard({}),{profession:'other',recognition:{reputation:1}}])
  blocked('organisation-role',s,'create-role','create',create(bad),'b');
 const check=standard({demonstrations:['inspect']});
 blocked('organisation-authority',s,'create-role','create',create(check));
 s=step(s,'create-role','create',create(check),'b');
 const appointment={subject:'a',role:'inspector'};
 s=trained(s);blocked('organisation-standing',s,'work','inspect');
 s=step(s,'work','shift');
 assert.equal(s.economy.balances.guild,8);assert.equal(s.organisations.guild.members.a.standing,3);
 blocked('professional-recognition',s,'appoint','appoint',appointment,'b');
 s=step(s,'work','inspect');s=step(s,'appoint','appoint',appointment,'b');
 assert.equal(s.organisations.guild.members.a.role,'inspector');validate(s);
});

test('paid recruitment rechecks entry, the offered role, job requirements and payroll without prepaying a shift',()=>{
 const d=definition(),o=d.organisations.guild;
 o.roles.member.standard=standard({mastery:{temper:10}});
 const terms={subject:'a',role:'smith',work:'post',bonus:2};
 o.livelihood={coinReserve:1,stock:{},opportunities:{},staffing:[{...terms,control:'invite',fact:'fact-applicant'}]};
 const invite=['invite-member','invite',terms,'b'];
 let s=setup(d);
 blocked('professional-recognition',s,'invite-member','invite',{role:'member',subject:'a',bonus:0},'b');
 blocked('professional-recognition',trained(s),...invite);
 s=tested(s);blocked('professional-capability',s,...invite);
 s=step(s,'qualify','exam');
 const senior=structuredClone(s);senior.targets.post.affiliation.minimumStanding=1;blocked('organisation-standing',senior,...invite);
 const poor=structuredClone(s);poor.economy.balances.guild=6;blocked('funds',poor,...invite);
 s=tested(setup(d,true));assert.deepEqual(recruitmentGoals(s,'b'),[]);
 s=step(s,'qualify','exam');
 const reserve=structuredClone(s);reserve.economy.balances.guild=7;assert.deepEqual(recruitmentGoals(reserve,'b'),[]);
 const turn=nextNpcTurn(s,'world');assert.equal(turn.actorId,'b');
 const offered=resolve(s,turn,'world');assert.equal(offered.result.npcAction.intent,'invite-member');
 const key=offered.result.institution.offer;
 s=committed(offered);assert.equal(s.organisations.guild.members.a,undefined);assert.equal(s.economy.balances.guild,10);
 assert.deepEqual(resolve(s,turn,'world'),offered);
 const accept=['accept-recruitment',key+'-accept-recruitment'];
 const drained=structuredClone(s);drained.economy.balances.guild=6;blocked('funds',drained,...accept);
 const lapsed=step(s,'work','loss');blocked('professional-capability',lapsed,...accept);
 const lost=step(lapsed,'work','loss');blocked('professional-recognition',lost,...accept);
 assert.equal(step(lost,'decline-recruitment',key+'-decline-recruitment').economy.balances.guild,10);
 const wage=organisationAdministration(s,'a').recruitment[0].wage;assert.equal(wage,5);
 s=step(s,...accept);assert.equal(s.economy.balances.guild,8);
 s=step(s,'work','post');assert.equal(s.economy.balances.guild,8-wage);assert.equal(s.economy.balances.a,14+wage);
});

test('authored founders, charter leaders and successors need their own standing at appointment',()=>{
 const d=definition();d.backgrounds.b.careers.smith.record.reputation=2;
 blocked('world-definition',initial(),'gm-register',null,d);
 let s=step(setup(),'gm-reveal',null,{actorId:'a',facts:['fact-charter']});
 const found=['found','charter',{founding:{name:'Second Forge',capital:5,open:true}}];
 blocked('professional-recognition',s,...found);
 const created=run(qualified(s),...found);assert.deepEqual(committed(created).organisations[created.result.institution.id].roles.smith.standard,proven);
 s=step(s,'join','join');
 const nominate=['nominate-successor','nominate',undefined,'b'];
 blocked('succession-unavailable',s,...nominate);
 s=step(qualified(s),...nominate);
 blocked('succession-unavailable',step(s,'work','loss'),'accept-succession','accept');
 s=step(s,'accept-succession','accept');assert.equal(s.organisations.guild.members.a.role,'leader');validate(s);
});

test('a historical member can bring real prior practice but cannot claim an unperformed guild trial',()=>{
 const d=definition(),fact='fact-helper';
 d.actors.c={...structuredClone(d.actors.b),living:ordinaryHuman('Sol'),knowledge:[fact]};
 d.accounts.push('c');d.lifecycles.c={ageSeconds:1000};
 d.entities.helper={kind:'person',name:'Sol',summary:'A former assistant.',links:[{kind:'actor',id:'c'}]};
 d.facts[fact]={entityId:'helper',text:'Sol has worked in the forge.',kind:'fact',discovery:'narrative'};
 d.backgrounds.c={events:[{fact,ageSeconds:100}],careers:{smith:{fact,record:{skills:['temper'],qualifications:[],reputation:10}}},proofs:[],
  memberships:{guild:{fact,role:'smith',standing:40}}};
 d.organisations.guild.roles.member.standard=standard({mastery:{temper:10}});
 blocked('world-definition',initial(),'gm-register',null,d);
 d.backgrounds.c.memberships.guild.role='member';
 assert.equal(setup(d).organisations.guild.members.c.standing,40);
 d.backgrounds.c.careers.smith.record.skills=[];
 blocked('world-definition',initial(),'gm-register',null,d);
});
