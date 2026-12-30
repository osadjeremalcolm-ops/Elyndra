// Only current local density matters. The promise of richer ground in
// future years cannot nourish today's trial, crop or rest.
import {flourishingAt} from './flourishing.mjs';

export function wildResponse(s,location){
 const density=flourishingAt(s,location)?.density??100;
 const surplus=Math.max(0,Math.min(100,density-100));
 return {
  trial:surplus>=50?2:surplus>=15?1:0,
  den:Math.floor(Math.min(5,surplus/10)),
  search:Math.min(15,Math.floor(surplus/3)),
  bloom:surplus>=20
 };
}
