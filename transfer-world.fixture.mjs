import {warWorld} from './war-world.fixture.mjs';
import {ensurePurse} from './family-support.mjs';
import {registerEstates} from './estate-charters.mjs';
import {validate} from './engine.mjs';

export function transferWorld(chartered=true){
 const s=warWorld(),g=s.politicalGeography;
 Object.assign(g.provinces.manor,{administration:'house',sovereign:'liege'});
 s.courtGovernment.seats.manor.form='house';
 s.actors.d.location='hall';
 s.organisations.liege=structuredClone(s.organisations.crown);
 s.organisations.liege.members={d:s.organisations.liege.members.c};
 s.economy.balances.liege=100;s.goods.stocks.liege={};
 s.world.entities.hall={kind:'city',name:'Hill Court',summary:'The hill capital.',links:[{kind:'entity',id:'liege'}],revision:0};
 s.world.entities.liege={kind:'kingdom',name:'Hill Crown',summary:'The hill kingdom.',links:[{kind:'entity',id:'hall'}],revision:0};
 g.provinces.upper={name:'Hill Court',kind:'province',seat:'hall',sovereign:'liege',locations:['hall']};
 s.courtGovernment.seats.upper={form:'crown'};
 s.diplomacy.capitals={liege:'upper',crown:'court'};
 const path=(location,to)=>({location,progress:0,travel:{to,seconds:1200,cost:0,requires:['walk']}});
 s.targets.uphill=path('yard','hall');s.targets.downhill=path('hall','yard');
 ensurePurse(s,'hall');
 if(chartered)registerEstates(s,{version:1,grants:{manor:{liege:'upper',amount:5,termDays:90,firstDays:10}}});
 validate(s);
 return s;
}
