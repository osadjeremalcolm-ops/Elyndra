import {validateSettlements} from './territorial-settlement.mjs';
import {only,own} from './court-government.mjs';
import {validateAnnals} from './political-annals.mjs';

export function registerGeopolitics(s,x){
 if(own(s,'geopolitics')||!s.conquest||!s.diplomacy||!only(x,['version'])||x.version!==1)
  throw Error('invalid geopolitical registration');
 s.geopolitics={version:1,annals:{},settlements:{}};
 return {provinces:Object.keys(s.politicalGeography.provinces).length};
}
export function validateGeopolitics(s){
 if(!own(s,'geopolitics'))return;
 const g=s.geopolitics,book=x=>x&&typeof x==='object'&&!Array.isArray(x);
 if(!s.conquest||!s.diplomacy||!only(g,['version','annals','settlements'])||
   g.version!==1||!book(g.annals)||!book(g.settlements))throw Error('invalid geopolitics');
 validateAnnals(s);
 validateSettlements(s);
}
