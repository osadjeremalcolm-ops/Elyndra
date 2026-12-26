import test from 'node:test';
import assert from 'node:assert/strict';
import {mortalCommunities} from './starting-world-data.mjs';
import {homelandPlaces,reservedHomelands} from './homeland-places.mjs';
import {homelandSites} from './homeland-registry.mjs';

const entity=(kind,name,links=[])=>({kind,name,links:links.map(id=>({kind:'entity',id}))});
function places(){
 const entities={
  'era-polity-capital':entity('city','Windholm Ward'),
  'era-polity-village':entity('village','Stoneridge Crossing'),
  'era-polity-service':entity('guild','Method examiner Guild'),
  'glassreach-haven':entity('city','Glassreach Haven'),
  'moonveil-estate':entity('estate','Moonbough Sanctuary'),
  'greenward-estate':entity('estate','Ferncross')
 };
 for(const c of mortalCommunities){
  const capital=c.region+'-capital';
  entities[capital]=entity('city',capital);
  entities[c.id]=entity('community',c.name,[capital]);
 }
 return {world:{entities,facts:{}},actors:{},politicalGeography:{provinces:{
  vale:{sovereign:'crown',seat:'valedorn-capital',locations:['valedorn-capital']}}}};
}

test('Local voices share places without joining peoples, offices or neighbourhoods',()=>{
 const s=places(),before=structuredClone(s);
 const rows=Object.keys(s.world.entities).flatMap(site=>homelandPlaces(s,site));
 assert.deepEqual(new Set(rows.map(r=>r.id)),new Set(reservedHomelands));
 assert.deepEqual(new Set(rows.flatMap(r=>r.peoples)),new Set([
  'human','orc','dwarf','dragonkin','goblin','builder','elf','halfling','beastfolk'
 ]));
 for(const r of rows){
  assert.match(r.id,/^[a-z][a-z0-9-]{0,47}$/);
  assert.ok(s.world.entities[r.anchor]&&r.institution&&r.custom&&r.tension);
 }
 const port=homelandPlaces(s,'lythria-capital');
 assert.deepEqual(port.map(r=>r.anchor),['tidehaven-lanternquay','tidehaven-breakwater']);
 assert.deepEqual(homelandPlaces(s,'tidehaven-breakwater').map(r=>r.id),['breakwater-watch']);
 const source=homelandPlaces(s,'luminspire-stonecourt').find(r=>r.id==='faceted-ledger');
 const copy=homelandPlaces(s,'glassreach-haven').find(r=>r.id===source.id);
 assert.equal(source.role,'lost-seat');
 assert.equal(copy.role,'diaspora');
 assert.notEqual(copy.custom,source.custom);
 source.peoples.length=0;
 assert.deepEqual(homelandPlaces(s,'asteria-capital').find(r=>r.id===copy.id).peoples,['builder']);
 assert.deepEqual(s,before);
});

test('Ward and ford, sanctuary and garden keep different interpretations of a common tradition',()=>{
 const s=places(),at=site=>homelandPlaces(s,site);
 s.mortalSubtypes={teachers:{race:'elf',settlements:{'era-polity-capital':72,'era-polity-village':58}},
  carriers:{race:'human',settlements:{'era-polity-capital':22,'era-polity-village':18}}};
 const [ward]=at('era-polity-capital'),crossing=at('era-polity-village');
 assert.equal(ward.id,'three-fires');
 assert.deepEqual(ward.peoples,['elf','human']);
 assert.equal(ward.institution,'Method examiner Guild');
 assert.equal(crossing.find(t=>t.id===ward.id).role,'shared');
 assert.ok(crossing.some(t=>t.id==='ford-table'));
 const [grove]=at('moonveil-estate'),[garden]=at('greenward-estate');
 assert.equal(grove.id,garden.id);
 assert.notEqual(grove.tension,garden.tension);
 s.world.entities['era-polity-capital'].name='Other capital';
 assert.notEqual(at('era-polity-capital')[0].id,ward.id);
});

test('Frontier pairs use the published practice and village reply, including through a provision district',()=>{
 const region='seeded-frontier-3',town=region+'-town',village=region+'-satellite';
 const s=places();
 Object.assign(s.world.entities,{
  [town]:entity('settlement','Briarfall Hollow'),[village]:entity('settlement','Montan Glade'),
  [region]:entity('region','Briarfall'),district:entity('settlement','Granary')
 });
 s.worldScopes={[region]:{kind:'region',locations:[town,village]}};
 s.civilianSettlements={district:{location:village,resident:12}};
 const [old]=homelandPlaces(s,town);
 s.world.facts['fact-culture-'+region+'-custom-bark']={kind:'fact',discovery:'narrative',entityId:region,
  text:'Briarfall Hollow — Stamp each bundle. Montan Glade — Smudge the mark.'};
 const [main]=homelandPlaces(s,town),[reply]=homelandPlaces(s,village);
 assert.equal(old.id,main.id);
 assert.equal(main.id,reply.id);
 assert.match(main.custom,/Stamp/);
 assert.doesNotMatch(main.custom,/Smudge/);
 assert.match(reply.custom,/Smudge/);
 assert.deepEqual(homelandPlaces(s,'district'),[reply]);
});

test('New realm settlements rely on declared communities and the physical world, never visitors',()=>{
 const s=places(),site='island';
 Object.assign(s.world.entities,{
  island:entity('town','Lucent'),shore:entity('wilderness','Landing'),moon:entity('realm','Rising Moon')
 });
 s.worldScopes={
  moon:{kind:'realm',realmProfile:{category:'luminous-forest'}},
  sky:{kind:'world',parent:'moon'},woods:{kind:'region',parent:'sky',locations:[site,'shore']}
 };
 const [row]=homelandPlaces(s,site);
 assert.match(row.custom,/lantern/);
 assert.equal(row.role,'frontier');
 assert.deepEqual(row.peoples,[]);
 assert.deepEqual(homelandPlaces(s,'shore'),[]);
 assert.deepEqual(homelandPlaces(s,'constructor'),[]);
 s.actors.visitor={location:site,living:{race:'human'}};
 assert.deepEqual(homelandPlaces(s,site),[row]);
 s.mortalSpecies={cloudkin:{settlements:{island:2}}};
 s.mortalSubtypes={ridge:{race:'dwarf',settlements:{island:1}},marsh:{race:'halfling',settlements:{shore:8}}};
 const [now]=homelandPlaces(s,site);
 assert.deepEqual(now.peoples,['cloudkin','dwarf']);
 assert.equal(now.id,row.id);
 s.worldScopes.woods.terrainIntegrity=0;
 assert.deepEqual(homelandSites(s,site),[{...now,role:'lost-seat',suspended:true}]);
 delete s.worldScopes.woods.terrainIntegrity;
 assert.deepEqual(homelandSites(s,site),[now]);
 s.worldScopes.sky.annihilated=true;
 assert.deepEqual(homelandSites(s,site),[{...now,role:'lost-seat',suspended:true}]);
});
