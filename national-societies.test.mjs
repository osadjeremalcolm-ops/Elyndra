import test from 'node:test';
import assert from 'node:assert/strict';
import {nationalSociety,nationalVoices} from './national-societies.mjs';
import {personalPaths} from './people-origins.mjs';

const entity=(name,kind='city',...links)=>({name,kind,links:links.map(id=>({kind:'entity',id}))});
function windholm(){
 const seat='era-polity-capital',ford='era-polity-village',sovereign='era-polity-authority';
 return {time:30,actors:{},targets:{},world:{entities:{
  [seat]:entity('Windholm Ward'),[ford]:entity('Stoneridge Crossing','village'),
  'era-polity':entity('Windholm Lineage Confederacy','polity'),
  [sovereign]:entity('Windholm Government','noble-house',seat),
  guild:entity('Independent examiners','guild',seat),rivermere:entity('Rivermere','community',seat),
  school:entity('Open Lattice','academy',seat),annals:entity('Windholm opening','archive','hills'),
  wilderness:entity('High Hills','wilderness'),elsewhere:entity('Lake','village')},
  facts:{
   'fact-windholm-three-fires':{entityId:'era-polity',kind:'fact',discovery:'narrative',revision:1,text:'Original accord.'},
   'fact-era-history-hills-tradition':{entityId:'annals',kind:'belief',discovery:'narrative',revision:2,text:'An uncertain account.'},
   'fact-private':{entityId:'guild',kind:'fact',revision:3,text:'An undisclosed candidate.'}}},
  worldScopes:{hills:{kind:'region',parent:'earth',locations:[seat,ford,'wilderness']},
   earth:{kind:'world',parent:'mortal'},mortal:{kind:'realm'}},
  politicalGeography:{provinces:{hills:{seat,sovereign,name:'Windholm Country',locations:[seat,ford,'wilderness']}}},
  courtGovernment:{seats:{hills:{form:'confederacy',delegations:['guild']}}},
  organisations:{guild:{},school:{},[sovereign]:{}},
  mortalSubtypes:{first:{race:'elf',settlements:{[seat]:2}},second:{race:'human',settlements:{[ford]:4}}}};
}
const ward='era-polity-capital',ford='era-polity-village',org='era-polity-authority';
test('A public account is local, independent of secrets and distinct from the private roll',()=>{
 const s=windholm(),before=structuredClone(s),p=nationalSociety(s,org);
 assert.deepEqual(p.peoples,['elf','human']);
 assert.equal(p.provinces[0].bindingDelegations,true);
 assert.deepEqual(p.provinces[0].delegations,['guild']);
 assert.ok(p.institutions.find(r=>r.id==='school').roles.includes('school'));
 assert.equal(p.legacy.find(r=>r.source==='annals').kind,'belief');
 const [w]=nationalVoices(s,ward),[f]=nationalVoices(s,ford);
 assert.equal(w.org,f.org);assert.match(w.text,/Three Fires/);assert.match(f.text,/Stoneridge/);
 assert.notEqual(w.text,f.text);
 assert.ok(!JSON.stringify([w,f]).includes('candidate'));
 assert.equal(nationalVoices(s,'rivermere')[0].org,org);
 for(const id of ['wilderness','elsewhere','unseen'])assert.deepEqual(nationalVoices(s,id),[]);
 assert.equal(nationalSociety(s,'guild'),undefined);
 p.provinces[0].delegations.push('conjured');
 assert.deepEqual(s,before);
});
test('An occupied seat retains its sovereign. A free outlying settlement keeps its own voice until destruction.',()=>{
 const s=windholm();s.militaryFronts={winter:{location:ward,owner:'rival'}};
 const p=nationalSociety(s,org);
 assert.deepEqual(nationalVoices(s,ward),[]);assert.deepEqual(nationalVoices(s,'rivermere'),[]);
 assert.equal(p.org,org);
 assert.equal(p.provinces[0].sites[0].controller,'rival');
 assert.ok(p.provinces[0].sites[0].occupied);
 assert.equal(nationalVoices(s,ford).length,1);
 s.worldScopes.earth.annihilated=true;
 assert.deepEqual(nationalVoices(s,ford),[]);
 assert.ok(nationalSociety(s,org).provinces[0].sites.every(t=>t.annihilated));
});
test('Eight native teaching records count distinct places. Attainments, guests and unnamed residents remain separate.',()=>{
 const s=windholm(),kinds={martial:'condition',soul:'study-perception',arcane:'study-principle',
  runic:'study-glyph',dimensional:'study',transmutation:'study',covenant:'study',mysticism:'study-liturgy'};
 s.actors.a={location:ward,living:{origin:'mortal',race:'goblin',health:{hp:3}}};
 s.civilianSettlements={ford:{location:ford,founder:org,resident:21,displaced:5,allocated:8,food:'grain',shortageDays:2}};
 for(const path of personalPaths){
  const t={location:ward,[path]:{kind:kinds[path]}};
  s.targets[path]=t;s.targets[path+'-again']=structuredClone(t);
  s.targets[path+'-secret']={...t,location:ford,secret:true};
  s.targets[path+'-past']={...t,location:ford,opportunity:{opensAt:1,closesAt:15,uses:1}};
  s[path==='soul'?'souls':path]={a:{order:1,circle:1,proofs:['one']}};
 }
 const profile=nationalSociety(s,org);
 assert.equal(profile.present.total,1);
 assert.equal(profile.cohorts.accounted,26);
 assert.equal(profile.livelihoods[0].shortageDays,2);
 assert.deepEqual(profile.present.ancestries,{goblin:1});assert.ok(!profile.peoples.includes('goblin'));
 for(const path of personalPaths){
  assert.deepEqual(profile.teaching[path],[ward]);
  assert.equal(profile.present.paths[path].attained,1);
 }
});
test('The five court traditions vary by institution and a generated council learns from its own realm',()=>{
 const s=windholm(),voices=new Set();
 for(const name of ['valedorn','asteria','dravaryn','lythria','elaris']){
  const seat=name+'-capital',school=name+'-academy';
  s.world.entities[name]=entity(name,'kingdom');
  s.world.entities[seat]=entity(name+' capital');
  s.world.entities[school]=entity(name+' school','academy');
  s.politicalGeography.provinces[name]={sovereign:name,seat,locations:[seat,school]};
  s.courtGovernment.seats[name]={form:'crown'};
  for(const site of [seat,school])voices.add(nationalVoices(s,site)[0].text);
 }
 assert.equal(voices.size,10);
 s.worldScopes.mortal.realmProfile={category:'luminous-forest'};
 s.worldScopes.hills.locations.push('elsewhere');
 s.world.entities.council=entity('Leaf Council','organisation');
 s.politicalGeography.provinces.leaf={sovereign:'council',seat:'elsewhere',locations:['elsewhere']};
 s.courtGovernment.seats.leaf={form:'council'};
 assert.match(nationalVoices(s,'elsewhere')[0].text,/light of the wood/);
 assert.equal(nationalSociety(s,'council').provinces[0].sites[0].realm,'mortal');
});
