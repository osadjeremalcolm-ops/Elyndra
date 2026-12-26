import {test} from 'node:test';
import assert from 'node:assert/strict';
import {prepareStartingWorld} from './starting-world.mjs';
import {practiceContext,practiceContexts} from './practice-context.mjs';
import {historicalPracticeHours} from './historical-eras.mjs';
import {YEAR,racialAdultYears} from './species.mjs';

test('private comparison uses the dated biography, present native stage and observed family grades without changing the world',()=>{
 const {state:s}=prepareStartingWorld({campaignId:'practice-context',seed:901,era:{name:'Long peace',year:720,masters:'abundant'}});
 const before=JSON.stringify(s);
 const report=practiceContexts(s,Object.keys(s.actors));
 const paths=new Set(Object.values(report).flat().map(row=>row.path));
 for(const path of ['martial','arcane','runic','soul','dimensional','transmutation'])assert.ok(paths.has(path),path);
 const [id,[row]]=Object.entries(report).find(([key,[x]])=>x.path==='martial'&&x.estimateHours>480&&
  x.ageAtBiography<Math.floor(s.lifecycles[key].ageSeconds/YEAR));
 const a=s.actors[id],adult=racialAdultYears(a.living,s);
 const date=s.backgrounds[id].events.find(e=>e.fact===row.fact);
 assert.equal(row.ageAtBiography,Math.floor(date.ageSeconds/YEAR));
 assert.equal(row.referenceHours,Math.round(historicalPracticeHours(row.ageAtBiography-adult,{masters:'abundant'},a.agency.personality.diligence)));
 assert.equal(row.grade,a.living.development.potential.find(p=>p.disciplines.includes('martial')).profile);
 for(const [family,value] of Object.entries(row.aptitudes))
  assert.equal(value,a.living.development.potential.find(p=>p.group==='martial-'+family).profile);
 assert.equal(row.needsExplanation,false);
 assert.deepEqual(practiceContexts(s,[id,id,'unknown']),{[id]:[row]});
 assert.equal(JSON.stringify(s),before);

 // A short biography need not explain today's stage. Credit later work to
 // the actual actor, leave opening rank unknown and preserve the live rank.
 date.ageSeconds=(adult+1)*YEAR;
 const [early]=practiceContext(s,id);
 assert.ok(early.needsExplanation&&early.currentStage>early.estimatedStage);
 assert.equal(early.laterPractice,false);
 const action=(actorId,elapsed)=>({encounterAction:{actorId,intent:'cultivate-martial'},
  result:{status:'committed',revision:s.revision+1,elapsed}});
 s.history.other=action('another',600);
 s.history.later=action(id,120);
 const [later]=practiceContext(s,id);
 assert.equal(later.liveSeconds,120);
 assert.ok(later.laterPractice);
 assert.equal(later.currentStage,row.currentStage);
 assert.equal(later.openingStage,undefined);
 date.ageSeconds=(adult-1)*YEAR;
 assert.equal(practiceContext(s,id),undefined);
 s.backgrounds[id].events=[];
 const [undated]=practiceContext(s,id);
 assert.equal(undated.ageAtBiography,null);
 assert.equal(undated.ageAtRegistration,Math.floor(s.lifecycles[id].ageSeconds/YEAR));
 s.history={};
 assert.equal(practiceContext(s,id),undefined);
});

test('no inferred biography or rank for missing, player or ordinary untrained actors',()=>{
 assert.equal(practiceContext(undefined,'unknown'),undefined);
 assert.equal(practiceContext({actors:{}},'constructor'),undefined);
 const actors={player:{controller:'player'},local:{controller:'world',living:{origin:'mortal'},agency:{}}};
 assert.deepEqual(practiceContexts({actors},['player','local','unknown']),{});
});
