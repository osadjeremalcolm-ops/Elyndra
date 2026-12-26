import test from 'node:test';
import assert from 'node:assert/strict';
import {ancientCivilisations,ancientVoices,ancientTraces} from './ancient-civilisations.mjs';
import {archaeologyBatches,ruinExpeditions} from './starting-world-archaeology.mjs';
import {frontierPractice} from './frontier-customs.mjs';

const entity=(kind,name,summary=name,links=[])=>({kind,name,summary,links});
const fact=(entityId,text,discovery='narrative')=>({kind:'fact',entityId,discovery,text});
const link=(kind,id)=>({kind,id});
const entry=(s,id)=>ancientCivilisations(s).find(r=>r.id===id);
function world(){
 const entities={},facts={},targets={};
 for(const [region] of ruinExpeditions){
  entities[region+'-ruin']=entity('ruin',region+' old site');
  entities[region+'-capital']=entity('city',region+' seat');
  entities[region+'-academy']=entity('academy',region+' academy');
 }
 const batches=archaeologyBatches({
  batch:()=>({entities:{},facts:{},targets:{},stocks:{},actors:{}}),entity,link,fact,
  person:(b,p)=>{b.actors[p.id]={agency:{goals:[]}};},career:()=>({}),
  route:(location,to,seconds)=>({location,travel:{to,seconds}})
 });
 for(const b of batches){
  Object.assign(entities,b.entities);
  Object.assign(facts,b.facts);
  Object.assign(targets,b.targets);
 }
 return {world:{entities,facts},targets,worldScopes:{}};
}
test('Canon separates the places of study from physical sites, disputed origins and earned field evidence',()=>{
 const s=world(),before=structuredClone(s),rows=ancientTraces(s),catalogue=ancientCivilisations(s);
 assert.equal(rows.length,10);
 assert.deepEqual(rows.filter(t=>t.kind==='ruin').map(t=>t.site),ruinExpeditions.map(([r])=>r+'-ruin-chamber'));
 assert.equal(new Set(rows.map(r=>r.id)).size,10);
 assert.equal(catalogue.filter(r=>r.kind==='civilisation').length,5);
 for(const [region] of ruinExpeditions){
  for(const kind of ['capital','academy']){
   const voices=ancientVoices(s,region+'-'+kind);
   assert.ok(voices.some(v=>!v.belief&&!v.requires));
   for(const r of rows)assert.ok(!JSON.stringify(voices).includes(s.world.facts[r.fact].text));
  }
  assert.deepEqual(ancientVoices(s,region+'-ruin'),[]);
  assert.deepEqual(ancientVoices(s,region+'-ruin-chamber'),[]);
 }
 for(const id of ['first-dragons','serpent-dynasty']){
  assert.deepEqual(entry(s,id).sites,[]);
  assert.ok(entry(s,id).readings.length);
 }
 const roots=entry(s,'rootbound-unknown');
 assert.equal(roots.kind,'unknown');
 assert.ok(roots.traces.every(t=>t.site.startsWith('elaris-')));
 assert.ok(roots.readings.every(v=>v.belief));
 assert.deepEqual(s,before);
});
test('Changing or concealing the source cannot turn an entrance or a translated rumour into evidence',()=>{
 const s=world(),chamber='valedorn-ruin-chamber',target='valedorn-ruin-a-record',tr='fact-old-imperial-translation';
 s.targets[target].progress=1;
 assert.ok(ancientTraces(s).some(t=>t.site===chamber));
 s.targets[target].secret=true;
 s.targets['valedorn-ruin-archaeologist-valedorn-record'].context.requiresKnowledge=[];
 assert.ok(!ancientTraces(s).some(t=>t.site===chamber||t.id==='valedorn-interpretation'));
 const f=s.world.facts;
 f[tr]=fact('valedorn-academy','An independent reading.','resolved');
 assert.ok(!ancientTraces(s).some(t=>t.fact===tr));
 f['fact-old-imperial-inscription']=fact('valedorn-academy','Untranslated.');
 s.targets['translate-old-imperial-inscription']={location:'valedorn-capital',context:{
  requiresKnowledge:['fact-old-imperial-inscription'],successFacts:[tr],research:{language:{}}}};
 assert.equal(ancientTraces(s).find(t=>t.fact===tr).legacy,'first-empire');
 f[tr].kind='belief';
 assert.ok(!ancientTraces(s).some(t=>t.fact===tr));
});
test('Windholm, the ford, academies, frontiers and realm settlements keep local public readings',()=>{
 const s=world(),{entities:e,facts:f}=s.world;
 e['era-polity']=entity('kingdom','Windholm Lineage Confederacy');
 const seats=['era-polity-capital','era-polity-village','era-polity-trad-lattice','era-polity-trad-living',
  'seeded-frontier-1-town','seeded-frontier-1-satellite','seeded-frontier-1-school','lantern','orchard','glassreach-haven'];
 for(const k of seats)e[k]=entity('settlement',k);
 s.worldScopes={glow:{kind:'realm',realmProfile:{category:'luminous-forest'}},away:{kind:'world',parent:'glow'},
  light:{kind:'region',locations:['lantern'],parent:'away'},here:{kind:'region',locations:['orchard']}};
 f[frontierPractice(2026,1,'river marsh').custom]=fact('seeded-frontier-1','River practice.');
 f['fact-era-history-here']=fact('era-history-here','The local opening.');
 const voices=seats.flatMap(k=>ancientVoices(s,k));
 assert.equal(new Set(voices.map(v=>v.id)).size,voices.length);
 for(const site of seats)assert.ok(voices.some(v=>v.site===site&&!v.belief&&!v.requires),site);
 assert.ok(voices.every(v=>/^[a-z][a-z0-9-]{0,54}$/.test(v.id)));
 assert.equal(new Set(voices.filter(v=>v.site.startsWith('seeded-frontier-')).map(v=>v.title)).size,3);
 assert.equal(voices[0].id,'windholm-water-steps');
 assert.ok(voices.some(v=>v.site==='era-polity-capital'&&v.belief&&v.legacy==='serpent-dynasty'));
 assert.equal(voices.find(v=>v.site==='lantern').legacy,'glow');
 assert.deepEqual(entry(s,'glow').sites,[]);
 s.worldScopes.light.terrainIntegrity=0;
 assert.deepEqual(ancientVoices(s,'lantern'),[]);
 s.civilianSettlements={orchard:{location:'era-polity-village'}};
 assert.deepEqual(ancientVoices(s,'orchard'),[]);
});
test('Guarded remnants and origin surveys point back to the actual survey and preserve account uncertainty',()=>{
 const s=world(),{entities:e,facts:f}=s.world;
 const work='era-polity-stone-rem-kiln',origin='origin-fire',shelf='shelf';
 e[work]=entity('ruin','Stone kiln');
 e[origin]=entity('archive','The first fire');
 e[shelf]=entity('wilderness','Rock shelf');
 f['fact-'+origin+'-account']={...fact(origin,'An oral account.'),kind:'belief'};
 for(const [source,site] of [[work,work],[origin,shelf]]){
  const info='fact-'+source,finding=info+'-finding';
  f[info]=fact(source,'Notice.');
  f[finding]=fact(source,'A layer of ash.','resolved');
  s.targets[source+'-survey']={location:site,context:{sharedSurvey:true,requiresKnowledge:[info],
   successFacts:[finding]}};
 }
 s.creatureTerritories={keeper:{location:work,survey:work+'-survey',permission:'fact-permission'}};
 const before=structuredClone(s),rows=ancientTraces(s).filter(t=>t.kind==='remnant');
 assert.deepEqual(rows.map(t=>[t.site,t.survey]),[[work,work+'-survey'],[shelf,origin+'-survey']]);
 assert.equal(entry(s,work).guardian,'keeper');
 assert.equal(entry(s,origin).accountKind,'belief');
 assert.deepEqual(entry(s,origin).sites,[shelf]);
 assert.deepEqual(ancientVoices(s,work),[]);
 assert.deepEqual(s,before);
});
test('Two successor accounts preserve independent provenance without restoring a predecessor',()=>{
 const s=world(),{entities:e,facts:f}=s.world,name='era-transition-bank',source='fact-'+name;
 const archive=e[name]=entity('archive','River compact');
 f[source]=fact(name,'A charter.');
 for(const k of ['east','west']){
  const id='era-polity-'+k;
  e[id]=entity('kingdom',k);
  archive.links.push(link('entity',id));
  f[source+'-'+k]=fact(id,'The '+k+' account.');
 }
 const r=entry(s,name);
 assert.equal(r.kind,'predecessor');
 assert.deepEqual(r.successors.map(x=>x.account),[source+'-east',source+'-west']);
 assert.deepEqual(r.sites,[]);
 delete f[source+'-west'];
 assert.equal(entry(s,name),undefined);
});
