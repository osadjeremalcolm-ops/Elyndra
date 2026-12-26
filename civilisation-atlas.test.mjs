import test from 'node:test';
import assert from 'node:assert/strict';
import {civilisationAt,civilisationAtlas} from './civilisation-atlas.mjs';

const person=(location,race='elf',origin='mortal')=>({location,living:{origin,race,health:{hp:25}}});
const entity=(kind,name,site)=>({kind,name,links:site?[{kind:'entity',id:site}]:[]});
function world(){
 return {
  actors:{a:person('port'),b:person('road','human'),c:person('ward','builder'),d:person('moon','orc')},
  world:{entities:{
   port:entity('city','The Lower Port'),road:entity('town','Watch Road'),ward:entity('town','Upper Ward'),
   moon:entity('wilderness','The Silver Plain'),crown:entity('kingdom','River Kingdom'),
   market:entity('guild','Porters','port'),abandoned:entity('guild','Disbanded','port'),visitors:entity('guild','Foreign College','ward')}},
  organisations:{crown:{},market:{},visitors:{members:{a:{}}},rival:{}},
  politicalGeography:{provinces:{
   delta:{name:'Delta',locations:['port','road'],sovereign:'crown',seat:'port'},
   hill:{name:'Hill',locations:['ward'],sovereign:'crown',seat:'ward'}}},
  worldScopes:{
   water:{kind:'realm'},shore:{kind:'world',parent:'water'},earth:{kind:'region',parent:'shore',locations:['port','road']},
   far:{kind:'world',parent:'water'},dust:{kind:'region',parent:'far',locations:['moon']}},
  biospheres:{earth:{capacity:16,populations:{swan:7}},dust:{capacity:6,populations:{wyrm:1}}},
  civilianSettlements:{
   west:{name:'West quay',location:'port',founder:'market',population:58,resident:40,displaced:6,allocated:10,deceased:2,
    development:{initial:55,born:3,uprooted:6,capacity:90,prosperity:53}},
   east:{name:'East ward',location:'ward',founder:'crown',population:70,resident:70,displaced:0,allocated:0}},
  militaryUnits:{host:{location:'road',capacity:10,sourceSettlement:'west'}},
  geopolitics:{annals:{x:{location:'road',kind:'growth',revision:2,at:5},y:{location:'port',kind:'occupation',revision:1,at:4}}}
 };
}
test('A provisioning district is not a city census, and visitors, stock and a field army do not fill it',()=>{
 const s=world(),before=structuredClone(s),v=civilisationAtlas(s,'a');
 assert.deepEqual(v.local.cohorts,{resident:40,displaced:6,allocated:10,accounted:46});
 assert.equal(v.local.present.total,1);
 assert.equal(v.local.history.development.born,3);
 assert.equal(v.local.history.civilianDeaths,2);
 assert.equal(v.local.history.latest.kind,'occupation');
 assert.equal(v.province.history.latest.kind,'growth');
 assert.equal(v.province.cohorts.accounted,46);
 assert.equal(v.province.present.total,2);
 assert.equal(v.province.coverage.unregisteredSites,1);
 assert.equal(v.polity.cohorts.accounted,116);
 assert.equal(v.polity.present.total,3);
 assert.equal(v.polity.provinces,2);
 assert.equal(v.world.cohorts.accounted,46);
 assert.deepEqual(v.region.habitat,{capacity:16,population:7});
 assert.deepEqual(v.realm.habitat,{capacity:22,population:8});
 assert.deepEqual(v.realm.present.ancestries,{elf:1,human:1,orc:1});
 v.local.history.development.born++;v.local.districts[0].resident=9;v.realm.present.ancestries.human++;
 assert.deepEqual(s,before);
 s.actors.a.location='road';
 const after=civilisationAtlas(s,'a');
 assert.equal(after.local.present.total,2);
 assert.equal(after.local.cohorts,undefined);
 assert.equal(after.province.cohorts.accounted,46);
 assert.equal(civilisationAt(s,'port').local.present.total,0);
 assert.equal(civilisationAt(s,'port').local.districts[0].resident,40);
});
test('Eight distinct personal paths overlap on one person, without conferring a rank for enrolment or a job for training',()=>{
 const s=world();
 for(const key of ['martial','souls','covenant','dimensional','transmutation','mysticism'])s[key]={a:{proofs:['one','two']}};
 s.arcane={a:{circle:3}};s.runic={a:{order:0},c:{order:4}};
 s.actors.a.career={smithing:{skills:['forging']}};
 s.actors.a.living.mixedHeritage={race:'dwarf'};
 const {local,polity}=civilisationAtlas(s,'a');
 assert.equal(local.present.total,1);
 assert.deepEqual(local.present.ancestries,{elf:1});
 assert.deepEqual(local.present.secondary,{dwarf:1});
 assert.deepEqual(local.present.careers,{smithing:1});
 const rows=local.present.paths;
 assert.equal(Object.keys(rows).length,8);
 for(const path of ['martial','soul','dimensional','transmutation','covenant','mysticism'])
  assert.deepEqual(rows[path],{enrolled:1,attained:1,highest:2});
 assert.deepEqual(rows.arcane,{enrolled:1,attained:1,highest:3});
 assert.deepEqual(rows.runic,{enrolled:1,attained:0,highest:0});
 assert.deepEqual(polity.present.paths.runic,{enrolled:2,attained:1,highest:4});
 assert.equal(polity.present.paths.martial.enrolled,1);
 assert.ok(!('godhood' in rows));
});
test('A living organisation requires an actual tie to the site. Occupation changes control without rewriting sovereignty or the founding record',()=>{
 const s=world();
 assert.deepEqual(civilisationAt(s,'port').institutions.map(x=>x.id),['crown','market']);
 s.militaryFronts={last:{location:'port',owner:'market'},siege:{location:'port',owner:'rival',supersedes:'last'}};
 s.world.entities.rival=entity('kingdom','River League');
 const v=civilisationAtlas(s,'a');
 assert.equal(v.jurisdiction.controller,'rival');
 assert.equal(v.jurisdiction.occupied,true);
 assert.equal(v.local.districts[0].founder,'market');
 assert.equal(v.local.districts[0].controller,'rival');
 assert.equal(v.polity.id,'crown');
 assert.deepEqual(v.institutions.map(x=>x.id),['crown','market','rival']);
 assert.deepEqual(v.institutions[1].grounds,['site']);
 s.militaryFronts.return={location:'port',owner:'market',supersedes:'siege'};
 assert.equal(civilisationAtlas(s,'a').jurisdiction.occupied,false);
});
test('Legacy ancestry, an accepted spirit, a personified beast and registered communities cannot be counted twice',()=>{
 const s=world();
 delete s.actors.a.living.race;
 s.actors.spirit=person('port');delete s.actors.spirit.living.race;s.spirits={spirit:{}};
 s.actors.swan=person('port','beastfolk','wildlife');
 s.actors.swan.living.beastOrigin='swan';s.actors.swan.wildlife={species:'swan',region:'earth'};
 s.actors.dead=person('port');s.lifecycles={dead:{death:{time:30}}};
 s.actors.echo=person('port');s.otherworld={echo:{released:true}};
 s.actors.past=person('port');s.reincarnations={past:{}};
 s.mortalSpecies={reedkin:{settlements:{port:100}}};s.mortalSubtypes={swanfolk:{race:'beastfolk',settlements:{port:19}}};
 const {local,region}=civilisationAtlas(s,'a');
 assert.equal(local.present.total,3);
 assert.equal(local.present.unrecorded,1);
 assert.equal(local.present.personified,1);
 assert.deepEqual(local.present.origins,{mortal:1,spirit:1,wildlife:1});
 assert.deepEqual(local.present.ancestries,{beastfolk:1});
 assert.deepEqual(local.communities,[{race:'reedkin'},{race:'beastfolk',subtype:'swanfolk'}]);
 assert.equal(region.habitat.population,7);
});
test('A partial map, a standalone realm and an annihilated world never fabricate empty populations or a common border',()=>{
 const s=world();
 const ward=civilisationAtlas(s,'c');
 assert.equal(ward.realm,undefined);assert.equal(ward.region,undefined);
 assert.equal(ward.polity.present.total,3);
 assert.equal(civilisationAt(s,'road').local.cohorts,undefined);
 assert.equal(civilisationAtlas(s,'missing'),undefined);
 s.worldScopes.far.annihilated=true;
 assert.equal(civilisationAt(s,'moon').annihilated,true);
 const living=civilisationAt(s,'port');
 assert.equal(living.realm.present.total,2);
 assert.deepEqual(living.realm.habitat,living.world.habitat);
 const bare={actors:{g:person('sky',null,'divine')},world:{entities:{sky:entity('divine-realm','Heavens')}}};
 const v=civilisationAtlas(bare,'g');
 assert.equal(v.realm.id,'sky');assert.equal(v.realm.present.total,1);
 assert.equal(v.jurisdiction,undefined);
 assert.deepEqual(v.institutions,[]);
 assert.equal(v.realm.cohorts,undefined);
});
test('Named civic homes distinguish a move from a visit and never change anonymous district totals',()=>{
 const s=world();
 const initial=civilisationAt(s,'port').local;
 assert.equal(initial.namedHomes,undefined);
 const entry=(site,first=site)=>({site,first,revision:5,at:10});
 s.civilHomes={homes:{a:entry('road','ward'),b:entry('port'),d:entry('port','moon')}};
 s.actors.guest=person('port');
 s.actors.dead=person('port');s.civilHomes.homes.dead=entry('port','road');
 s.actors.fallen=person('port');s.civilHomes.homes.fallen=entry('moon');
 s.lifecycles={dead:{death:{time:12}},fallen:{death:{time:13}}};
 const before=structuredClone(s),v=civilisationAtlas(s,'a');
 assert.deepEqual(v.local.namedHomes,{registered:2,away:2,newcomers:1,visitors:1});
 assert.equal(v.local.present.total,2);
 assert.deepEqual(v.province.namedHomes,{registered:3,away:1,newcomers:2,visitors:0});
 assert.deepEqual(v.region.namedHomes,v.province.namedHomes);
 assert.deepEqual(v.world.namedHomes,v.province.namedHomes);
 assert.deepEqual(v.polity.namedHomes,v.province.namedHomes);
 assert.deepEqual(v.realm.namedHomes,{registered:3,away:0,newcomers:2,visitors:0});
 assert.deepEqual(civilisationAt(s,'ward').local.namedHomes,{registered:0,away:0,newcomers:0,visitors:0});
 assert.deepEqual(v.local.cohorts,initial.cohorts);
 assert.deepEqual(s,before);
 s.actors.b.location='port';
 assert.equal(civilisationAt(s,'port').local.namedHomes.away,1);
 s.civilHomes.homes.a=entry('port','ward');
 assert.deepEqual(civilisationAt(s,'port').local.namedHomes,{registered:3,away:1,newcomers:2,visitors:0});
 assert.deepEqual(civilisationAt(s,'port').local.cohorts,initial.cohorts);
});
