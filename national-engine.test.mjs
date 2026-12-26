import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createStartingWorld} from './starting-world.mjs';
import {resolveCurrent,validate,civilisationContext} from './engine.mjs';
import {inspectGmContextState} from './bridge.mjs';
import {gameplayActionWindows} from './system-windows.mjs';
import {compactScene} from './gm-turn.mjs';
import {dynasticHistory} from './dynastic-history.mjs';
import {officeChoices,officeResponses} from './national-succession.mjs';
import {knownSources} from './national-sources.mjs';

let base;
function start(){
 if(!base){
  const s=createStartingWorld({campaignId:'national-annals',playerName:'Kia',region:'valedorn'});
  const x=submit(s,{intent:'gm-register',inputs:{politicalGeography:{version:1,provinces:{
   highmere:{name:'Highmere',seat:site,locations:[site],sovereign:org},
   sunward:{name:'Sunward March',seat:'aurevane-estate',locations:['aurevane-estate'],kind:'estate',
    administration:'house-aurevane',sovereign:org}
  }}}});
  assert.equal(x.result.status,'committed',x.result.reason);
  base=x.state;
 }
 return structuredClone(base);
}
const scope=(s,x)=>({campaignId:s.campaignId,rulesVersion:s.rulesVersion,expectedRevision:s.revision,requestId:'entry-'+s.revision,...x});
const submit=(s,x,who=x.actorId==='a'?'player':'gm')=>resolveCurrent(s,scope(s,x),who);
const req=({actorId,intent,targetId})=>({actorId,intent,targetId});
function act(s,x,who){
 const {state:n,result:r}=submit(s,x,who);
 assert.equal(r.status,'committed',JSON.stringify([x,r.reason]));
 assert.equal(r.roll,null);
 validate(n);
 return n;
}
const find=(s,id,kind,k,path)=>civilisationContext(s,id).options.find(o=>o.kind===kind&&(!k||o.subject===k)&&o.path===path);
function read(s,id,kind,k,path){
 const o=find(s,id,kind,k,path);assert.ok(o,[id,kind,k,path].join(' '));
 const n=act(s,req(o)),r=n.history['entry-'+s.revision].result;
 assert.equal(n.time-s.time,o.seconds);assert.equal(r.staminaDelta??0,-o.stamina||0);
 assert.match(JSON.stringify(gameplayActionWindows(r).windows),/Archive|National history/);
 assert.deepEqual(resolveCurrent(n,scope(s,req(o)),id==='a'?'player':'gm').result,r);
 return n;
}
const org='valedorn',house='valedorn-royal-house',site='valedorn-capital',king='valedorn-ruler',heir='valedorn-heir';
const line=s=>dynasticHistory(s,org);
const pick=(s,id,v)=>req(officeChoices(s,id).find(x=>x.intent===v));
const nominate=s=>act(s,pick(s,king,'nominate-successor'));

test('Actual royal decisions bind a reign to an accepted transfer. A private choice cannot inform an uninvolved reader.',()=>{
 const s=start(),before=structuredClone(s);
 const survey=inspectGmContextState(s,'gm','a',{peoples:{nations:true}}).peoples.nations;
 assert.deepEqual(s,before);
 assert.ok(survey.polities.some(x=>x.org===org));assert.deepEqual(survey.lines.find(x=>x.org===org).heads,[king]);
 assert.throws(()=>inspectGmContextState(s,'player','a',{peoples:{nations:true}}));
 assert.ok(!officeChoices(s,'a').length);
 const offer=pick(s,king,'nominate-successor');
 assert.equal(submit(s,offer,'player').result.status,'rejected');
 assert.equal(submit(s,{...offer,actorId:heir}).result.status,'rejected');
 const n=nominate(s);assert.deepEqual(line(n).heads,[king]);
 assert.equal(line(n).transitions.length,0);
 const yes=pick(n,heir,'accept-succession');
 const no=act(n,pick(n,heir,'reject-succession'));
 assert.equal(line(no).transitions.length,0);assert.deepEqual(line(no).heads,[king]);
 assert.equal(submit(no,yes).result.status,'rejected');
 const cancel=act(n,pick(n,king,'cancel-succession'));
 assert.equal(submit(cancel,yes).result.status,'rejected');
 const w=act(n,yes),h=line(w);
 assert.deepEqual(h.heads,[heir]);assert.equal(h.transitions.length,1);
 const [prior,current]=h.reigns;
 assert.equal(prior.holder,king);assert.equal(prior.end.at,w.time);assert.ok(!prior.accession);
 assert.equal(current.holder,heir);assert.equal(current.accession.at,w.time);assert.ok(current.current);
 const corrupt=structuredClone(w);
 corrupt.history['entry-'+n.revision].result.political.predecessor=heir;
 assert.throws(()=>validate(corrupt),/accession/);
 assert.deepEqual(s.kinship,w.kinship);assert.deepEqual(s.civilianSettlements,w.civilianSettlements);
 // Before the public annals office is established the private handover
 // gives the player no new source, even in the same location.
 assert.equal(h.transitions[0].annal,undefined);
 assert.ok(!find(w,'a','nation-transition'));
 assert.deepEqual(w.actors.a.knowledge,s.actors.a.knowledge);
 validate(JSON.parse(JSON.stringify(w)));
});

test('A named NPC may answer according to motives. An explicit response, missing title or absence takes precedence.',()=>{
 const s=start(),n=nominate(s);
 const a=n.actors[heir],p=a.agency.personality;
 Object.assign(p,{ambition:99,caution:1});
 assert.equal(officeResponses(n,heir)[0].goal.intent,'accept-succession');
 a.agency.relationships[king]={trust:0,loyalty:0,respect:0,resentment:40};
 Object.assign(p,{ambition:1,caution:99});
 assert.equal(officeResponses(n,heir)[0].goal.intent,'reject-succession');
 a.location='aurevane-estate';
 assert.equal(officeChoices(n,heir).length,0);
 s.kinship[heir].titles={[house]:'relinquished'};
 assert.equal(officeChoices(s,king).length,0);
 const t=start();t.targets.custom={location:site,progress:0,secret:true,political:{org,kind:'nominate-successor',incoming:heir,fallback:'member',seconds:300,cost:0,uses:1}};
 assert.equal(officeChoices(t,king).length,0);
});

test('GM records are ordered accounts. A rival tradition cannot create an ancestor, a certified fact or a claim.',()=>{
 const s=start(),record={site,org,house,title:'The mill roll',period:'Years of the swollen ford',account:'The millers maintained the upper ferry.'};
 const reg=rows=>({intent:'gm-register',inputs:{dynasticChronicles:rows}});
 const a={...record,kind:'foundation'},b={...record,kind:'reign',after:'mill',holder:'The Ferry Queen',title:'A broken seal'};
 const c={...record,kind:'tradition',disputes:'seal',account:'The ferry pilots call her a keeper.',title:'A second account'};
 for(const bad of [{seal:b},{mill:{...a,org:'elaris'}},{mill:{...a,after:'seal'},seal:b},{mill:{...a,holder:'ruler'}},{mill:{...a,site:'unknown'}}]){
  assert.equal(submit(s,reg(bad)).result.status,'rejected');
 }
 const register=reg({seal:b,mill:a,ferryman:c});
 assert.equal(submit(s,register,'player').result.status,'rejected');
 const {state:w,result:r}=submit(s,register);
 assert.equal(r.status,'committed',r.reason);assert.equal(w.time,s.time);
 assert.deepEqual(w.actors,s.actors);assert.deepEqual(line(w),line(s));
 assert.equal(submit(w,register).result.status,'rejected');
 const history=inspectGmContextState(w,'gm','a',{peoples:{nations:true}}).peoples.nations.lines.find(x=>x.org===org);
 assert.deepEqual(history.chronicles.map(x=>x.id),['mill','seal','ferryman']);
 assert.ok(!JSON.stringify(compactScene(w,'a',{scene:'dialogue'})).includes(b.holder));
 const first=find(w,'a','nation-chronicle');assert.equal(first.ref,'mill');
 assert.equal(submit(w,{...req(first),inputs:{account:'new ruler'}}).result.status,'rejected');
 let u=read(w,'a','nation-chronicle');u=read(u,'a','nation-chronicle');
 const rival=find(u,'a','nation-chronicle');assert.equal(rival.ref,'ferryman');
 u=read(u,'a','nation-chronicle');
 assert.equal(u.world.facts[rival.subject].kind,'belief');
 assert.equal(knownSources(u,'a').length,2);
 assert.ok(!find(u,'a','archive-edit',rival.subject,'ordinary'));
 assert.deepEqual(line(u),line(s));
 const altered=structuredClone(u);altered.world.facts[rival.subject].kind='fact';
 assert.throws(()=>validate(altered));
});

test('Two distinct readings support an edition. After travel the reader can compare local voices and carry the checked text.',()=>{
 const s=start(),other='power-graincompact-leader';
 let w=read(s,'a','nation-country');
 const [f]=knownSources(w,'a');
 assert.ok(!w.actors[other].knowledge.includes(f.fact));
 w=read(w,'a','archive-edit',f.fact,'ordinary');
 assert.ok(!find(w,other,'archive-check',f.fact));
 w=read(w,other,'nation-country');
 w=read(w,other,'archive-check',f.fact);
 w=read(w,'a','archive-read',f.fact);
 assert.ok(!find(w,'a','nation-compare'));
 w=act(w,{actorId:'a',intent:'move',targetId:'road-aurevane'});
 w=read(w,'a','archive-carry',f.fact);
 w=read(w,'a','nation-country');
 w=read(w,'a','nation-compare');
 assert.equal(knownSources(w,'a').length,3);
 assert.ok(!find(w,'a','nation-compare'));
 assert.deepEqual(w.kinship,s.kinship);
 validate(JSON.parse(JSON.stringify(w)));
});
