// Ask each owner for its actual limit. No cross-discipline substitute,
// inferred mana for a nonmage, or personal battery for Runic work.
import {martialCapacity} from './martial.mjs';
import {arcaneReserveCapacity} from './arcane.mjs';
import {soulReserveCapacity} from './soul.mjs';
import {spatialCapacity} from './dimensional-refinement.mjs';
import {genesisCapacity,metabolicCapacity} from './transmutation-refinement.mjs';
import {resonanceCapacity} from './covenant-refinement.mjs';
import {mysticismReserveCapacity} from './mysticism.mjs';

const limits={martial:(s,id,l,m)=>martialCapacity(s,id,m),arcane:arcaneReserveCapacity,
 soul:soulReserveCapacity,dimensional:spatialCapacity,transmutation:genesisCapacity,
 covenant:resonanceCapacity,mysticism:mysticismReserveCapacity};
const owner=k=>k==='soul'?'souls':k;
export const reserveFields={martial:'vital',arcane:'mana',soul:'su',dimensional:'sru',
 transmutation:'gcu',covenant:'cru',mysticism:'charge'};
export function nativeCapacity(s,id,key){
 if(!Object.hasOwn(limits,key))return 0;
 const m=s[owner(key)]?.[id],law=s[key+'Laws']?.[m?.law];
 return m&&law?limits[key](s,id,law,m):0;
}
export function personalReservoirs(s,id){
 const rows={};
 for(const [key,field] of Object.entries(reserveFields)){
  const m=s[owner(key)]?.[id];
  if(!m)continue;
  const current=key==='arcane'?s.actors[id].mana:m[field];
  rows[key]={current,capacity:nativeCapacity(s,id,key)};
  if(key==='transmutation')rows[key].metabolic={current:m.metabolic,capacity:metabolicCapacity(s,id,s.transmutationLaws[m.law],m)};
 }
 return rows;
}

function setOpening(s,id,key,field,value){
 const m=key==='arcane'?s.actors[id]:s[owner(key)][id];
 m[field]=value;
}

// Only at a checked first historical enrollment. An explicitly authored
// balance wins, including zero. Existing actors keep shared mana, even
// when they first disclose a previously unrecorded Arcane path.
export function historicalReserves(s,id,key,input,{existing=false,mana,generated=false}={}){
 if(!Object.hasOwn(reserveFields,key))return;
 const m=s[owner(key)][id],actor=s.actors[id],field=reserveFields[key];
 if(key==='arcane'&&(existing||mana!==undefined||actor.mana!==s.arcaneLaws[m.law].baseCapacity||m.circle<=0))return;
 if(key==='mysticism'&&!m.proofs.length||key==='transmutation'&&!m.proofs.length)return;
 const p=actor.agency?.personality;
 // In generated lives, each person maintains a margin according to
 // individual caution and diligence. No random draws or staged actions.
 const percent=generated&&p?Math.min(100,65+Math.floor((p.caution+p.diligence)/5)):100;
 if(!Object.hasOwn(input,field)){
  const max=nativeCapacity(s,id,key);
  if(max)setOpening(s,id,key,field,Math.floor(max*percent/100));
 }
 if(key==='transmutation'&&!Object.hasOwn(input,'metabolic'))
  m.metabolic=Math.floor(metabolicCapacity(s,id,s.transmutationLaws[m.law],m)*percent/100);
}
