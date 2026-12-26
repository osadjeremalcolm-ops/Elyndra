import {defenceWorld} from './defence-world.fixture.mjs';
import {perform,register} from './estate-charters.fixture.mjs';
import {installPolitics} from './political-economy.mjs';
export function warWorld(enable=true){
 const s=defenceWorld();
 const p=s.politicalGeography.provinces.manor;p.sovereign='house';delete p.administration;
 s.world.entities.east={kind:'town',name:'East Ward',summary:'Eastern harbour district.',links:[],revision:0};
 s.goods.stocks.east={grain:180};s.economy.balances.east=30;
 s.civilianSettlements.east={...structuredClone(s.civilianSettlements.town),name:'East Ward',location:'port',founder:'crown',
  governance:{confidence:{crown:75},grievances:0,serviceDays:{}}};
 s.territorialDefence.districts.east={};
 installPolitics(s);
 const n=register(s,{courtGovernment:{version:1,seats:{manor:{form:'crown'},court:{form:'crown'}}},
  diplomacy:{version:1,capitals:{house:'manor',crown:'court'}}});
 return enable?register(n,{conquest:{version:1}}):n;
}
export function company(s,id,district){
 for(const x of [{kind:'open-defence'},{kind:'fund-defence',amount:20},{kind:'raise-company',count:10}])
  s=perform(s,id,{district,...x}).state;
 return s;
}
export const crisis=s=>Object.keys(s.conquest.wars)[0];
export const warOrder=(s,id,kind)=>perform(s,id,{kind,war:crisis(s)}).state;
export const fileWar=s=>perform(s,'b',{kind:'press-claim',home:'town',target:'east'}).state;
export function warning(s){
 const n=fileWar(s);n.time+=3600;
 return warOrder(n,'b','issue-ultimatum');
}
export function war(s){
 let n=warning(company(company(s,'b','town'),'c','east'));
 n.time=n.conquest.wars[crisis(n)].arrives+86400;
 n=warOrder(n,'b','commit-company');
 n=warOrder(n,'c','commit-company');
 return warOrder(n,'b','declare-war');
}
