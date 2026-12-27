import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createStartingWorld} from './starting-world.mjs';
import {resolveCurrent,validate} from './engine.mjs';
import {devotionalRole,registerSpiritLineages} from './company-devotions.mjs';
import {contextualSpiritLineage} from './spirit-lineage-authoring.mjs';
import {spiritEncounterAttacks} from './spirit-evolution.mjs';
import {nativeCapacity} from './personal-reserves.mjs';

const spirit='root-echo',speaker='power-roots-worker',petitioner='power-hearth-worker';
const original=createStartingWorld({campaignId:'first-echo',region:'elaris',playerName:'Fen',progressionDifficulty:'high'});
function route(s){
 const a=s.actors[spirit],apt=a.living.development.potential.find(g=>g.disciplines.includes('covenant')).profile;
 return contextualSpiritLineage(7,a.location,s.spirits[spirit].nature,apt).lineage;
}
const request=(s,inputs,id)=>({campaignId:s.campaignId,expectedRevision:s.revision,rulesVersion:s.rulesVersion,requestId:id,intent:'gm-register',inputs});
test('an older independent spirit may recover its lineage once, with no inherited attack, form, consent or reserve change',()=>{
 const s=structuredClone(original),lineage=route(s);
 const q=request(s,{spiritLineages:{[spirit]:lineage}},'recover-lineage');
 assert.equal(resolveCurrent(s,q,'player').result.status,'rejected');
 const {state:t,result:r}=resolveCurrent(s,q,'gm');
 assert.equal(r.status,'committed',r.detail);
 assert.deepEqual(s,original);
 assert.deepEqual(resolveCurrent(t,q,'gm').result,r);
 assert.equal(resolveCurrent(t,request(t,q.inputs,'again'),'gm').result.status,'rejected');
 assert.equal(t.time,s.time);assert.equal(t.rng,s.rng);
 assert.deepEqual(t.covenant,s.covenant);assert.deepEqual(t.actors,s.actors);
 assert.deepEqual(t.covenantPacts,s.covenantPacts);
 assert.equal(nativeCapacity(t,spirit,'covenant'),nativeCapacity(s,spirit,'covenant'));
 const practice=devotionalRole(t,spirit,'covenant').spirit;
 assert.equal(practice.lineage,lineage.name);
 assert.deepEqual(practice.learned,[]);
 assert.deepEqual(practice.routes[0].missing,['stability','expression']);
 assert.deepEqual(spiritEncounterAttacks(t,spirit,speaker),[]);
 validate(t);
});
test('lineage registration rejects retcons, inherited grants and mixed invalid records atomically',()=>{
 const s=structuredClone(original),lineage=route(s);
 const attempt=v=>registerSpiritLineages(s,{[spirit]:v});
 assert.throws(()=>attempt({...lineage,heritage:{}}));
 assert.throws(()=>attempt({...lineage,potential:{...lineage.potential,name:'S'}}));
 assert.throws(()=>registerSpiritLineages(s,{[spirit]:lineage,[speaker]:lineage}));
 const foreign=structuredClone(lineage);foreign.forms.a.trial.location='elsewhere';
 assert.throws(()=>attempt(foreign));
 assert.deepEqual(s,original);
 s.actors[spirit].controller='player';
 assert.throws(()=>attempt(lineage));
 s.actors[spirit].controller='world';
 s.actors[spirit].living.health.hp=0;
 assert.throws(()=>attempt(lineage));
});
test('communion, a proposal and a closed pact never supply a live release',()=>{
 const s=structuredClone(original),fact=s.spirits[spirit].fact;
 s.covenant[speaker].perceived=spirit;
 s.actors[speaker].knowledge.push(fact);
 s.covenantPacts={draft:{spirit,initiator:speaker,fact,terms:{initiator:2,spirit:1}}};
 const x=devotionalRole(s,speaker,'covenant');
 assert.equal(x.partners[0].peer,spirit);
 assert.equal(x.agreements[0].status,'draft');
 assert.ok(x.constraints.includes('no-fulfilled-pact'));
 s.covenantPacts.draft.state={status:'fulfilled',until:s.time,channeled:true};
 assert.equal(devotionalRole(s,speaker,'covenant').agreements[0].status,'expired');
 s.covenantPacts.draft.state.status='closed';
 assert.equal(devotionalRole(s,speaker,'covenant').agreements[0].status,'closed');
 s.actors[speaker].knowledge=s.actors[speaker].knowledge.filter(k=>k!==fact);
 assert.deepEqual(devotionalRole(s,speaker,'covenant').agreements,[]);
});
test('patron, site, current approval and an actual blessing remain separate for a novice',()=>{
 const s=structuredClone(original),id=petitioner;
 const view=()=>devotionalRole(s,id,'mysticism');
 assert.ok(view().sites.some(x=>x.local&&x.patron==='deity-hearth'));
 assert.equal(view().patron,undefined);
 s.mysticismRequests={[id]:{purpose:'communion',site:'sacred-site-hearth',beneficiary:id,status:'pending',until:s.time+300}};
 assert.ok(view().constraints.includes('await-patron'));
 assert.ok(!view().options.some(x=>x.kind==='commune'));
 s.mysticismRequests[id].status='approved';
 s.mysticismRequests[id].until=s.time;
 assert.equal(view().petition.status,'expired');
 assert.ok(!view().options.some(x=>x.kind==='commune'));
 assert.equal(view().blessing,undefined);
 s.actors[id].knowledge=[];
 assert.deepEqual(view().sites,[]);
 assert.equal(devotionalRole(s,id,'covenant'),undefined);
});

import {ready,meeting} from './tidevault-fixture.mjs';
test('the final grade shows its actual two spirits and funded terms, with no automatic field or network release',()=>{
 const s=meeting('covenant'),snapshot=structuredClone(s);
 const row=devotionalRole(s,'a','covenant');
 assert.equal(row.grade,15);assert.equal(row.networks.length,1);
 assert.equal(row.networks[0].fieldGrade,0);
 assert.deepEqual(row.networks[0].members.map(r=>r.spirit).sort(),['mist-echo','root-echo']);
 assert.ok(row.networks[0].members.every(r=>r.joined&&!r.authorization));
 assert.ok(row.agreements.every(r=>r.status==='fulfilled'));
 assert.deepEqual(s,snapshot);
});
test('a carried incarnation is attributed to its real priest and ends with the paid uses',()=>{
 const s=ready('mysticism'),view=()=>devotionalRole(s,'a','mysticism');
 const x=view();
 assert.equal(x.consecration,18);assert.equal(x.patron,'deity-hearth');
 assert.equal(x.petition.status,'spent');
 assert.deepEqual(x.sites.flatMap(site=>site.sources),[{mode:'incarnation',owner:'a'}]);
 s.mysticism.a.incarnation.remaining=0;
 assert.deepEqual(view().sites.flatMap(site=>site.sources),[]);
});
