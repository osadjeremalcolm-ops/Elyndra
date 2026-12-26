import {estateWorld,perform,register} from './estate-charters.fixture.mjs';
import {installPolitics} from './political-economy.mjs';

export function defenceWorld(enable=true){
 const s=estateWorld(false);
 s.world.entities.town={kind:'town',name:'West Ward',summary:'Lime market district.',links:[],revision:0};
 s.goods.items.grain={kind:'food',name:'Grain'};s.goods.stocks.town={grain:180};s.economy.balances.town=30;
 s.civilianSettlements={town:{name:'West Ward',location:'yard',founder:'house',food:'grain',population:200,resident:200,displaced:0,
  allocated:0,storage:300,productivity:15,infrastructure:100,stability:80,shortageDays:0,revision:0,
  governance:{confidence:{house:75},grievances:0,serviceDays:{}},fiscal:{reserveCoins:20,levyPercent:10,dailyCap:5}}};
 installPolitics(s);
 return enable?register(s,{territorialDefence:{version:1}}):s;
}
export const order=(s,kind,inputs={})=>perform(s,'b',{district:'town',kind,...inputs}).state;
export const warrant=s=>order(order(s,'open-defence'),'fund-defence',{amount:20});
export const raised=s=>order(s,'raise-company',{count:10});
export const watch=s=>order(s,'post-watch');
