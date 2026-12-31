import {wonder as spatial} from './spatial-wonders.mjs';
import {wonder as learned} from './learned-wonders.mjs';
import {wonder as sacred} from './sacred-wonders.mjs';
import {wonder as genesis} from './genesis-wonders.mjs';
import {inheritedScale} from './inherited-might.mjs';
const read={martial:spatial,dimensional:spatial,arcane:learned,runic:learned,soul:learned,
 transmutation:genesis,mysticism:sacred,covenant:sacred};
export function lineageWonder(s,a,key,c){
 if(!c||!['heavenly','divine','supreme'].includes(s.inheritanceCatalog?.[c.id]?.grade)||!inheritedScale(s,a,key,c))return;
 const m=s[key==='soul'?'souls':key][a],l=s[key+'Laws'][m.law],t=(l.identity?.traits??l.traits)[c.id];
 return read[key](s,a,key,c,m,l,t);
}
