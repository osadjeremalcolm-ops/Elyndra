import {goldenDate,goldenPhase} from './golden-age.mjs';
import {regionAt} from './world-scope.mjs';
import {sourceAt} from './world-source.mjs';

export function flourishingAt(s,location){
 if(!s.flourishing)return null;
 const region=regionAt(s,location),when=goldenDate(s,region);
 if(!when)return null;
 return {phase:goldenPhase(when.year),year:when.year,region,...sourceAt(s,location)};
}
