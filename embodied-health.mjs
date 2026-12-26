import {enduranceDevelopment,healthDevelopment} from './physical-health.mjs';
import {martialAttainedHealth} from './martial.mjs';
import {beastScale,legacyBeastScale} from './native-durability.mjs';
import {raceOf,racialProfile} from './species.mjs';
import {deceased} from './lifecycle.mjs';

const uint=x=>Number.isSafeInteger(x)&&x>=0;

// Explicit, one-off GM reconciliation on the transaction's private copy.
// No inferred progression, technique costs, rest, healing or new beast bands.
// Compare permanent maxima, since wounds and spent effort are independent.
export function reconcileEmbodiedHealth(s,id){
 const a=s.actors[id],h=a?.living?.health,unchanged={maxHpDelta:0,maxStaminaDelta:0};
 if(s.embodiedAscension!==true||a?.controller!=='world'||!h?.hp||deceased(s,id))return unchanged;
 const hp=healthDevelopment(s,id),stamina=enduranceDevelopment(s,id);
 if(!hp&&!stamina)return unchanged;
 const previous=legacyBeastScale(s,id),current=beastScale(s,id);
 const oldStamina=h.maxStamina??0;
 let maxHpDelta=0,maxStaminaDelta=0,basis;
 if(current>previous){
  // The old and new bodies include exactly the same morph, species, wounds,
  // and personal paths. Compare the strongest owner on each side, leaving
  // any separately earned morphology or custom base capacity in place.
  const priorHp=healthDevelopment(s,id,previous);
  const priorStamina=enduranceDevelopment(s,id,false,previous);
  // The max HP and endurance winners can differ. A stronger personal
  // endurance contribution must not suppress a change in beast HP or
  // vice versa. At low bands species health can exceed the whole gain,
  // so the previous endurance signature also identifies that transition.
  const oldEndurance=oldStamina>=100+priorStamina&&oldStamina<100+stamina;
  if(oldEndurance)maxStaminaDelta=stamina-priorStamina;
  if(h.maxHp>priorHp&&(h.maxHp<=hp||oldEndurance))
   maxHpDelta=Math.max(0,hp-priorHp);
  else if(h.maxHp<=priorHp&&oldStamina<=100)
   maxHpDelta=hp;
  basis='beast-scale';
 }else{
  // Only recognise the recorded racial baseline, a bare body with its
  // Martial tissue bonuses, or the earlier linear advancement formula.
  // Unidentified health totals (including custom wildlife) are ambiguous.
  const base=racialProfile(raceOf(a.living),s)?.baseHP;
  if(base){
   const direct=martialAttainedHealth(s,id);
   const credited=h.maxHp-base-direct;
   if(h.maxHp===base||credited===0){
    maxHpDelta=hp-credited;
    basis='missing-health';
   }else if(credited>0&&credited<hp&&credited===healthDevelopment(s,id,undefined,true)){
    maxHpDelta=hp-credited;
    basis='linear-health';
   }
  }
 }
 if(stamina&&(!oldStamina||oldStamina===100)){
  maxStaminaDelta=100+stamina-oldStamina;
  basis??='missing-stamina';
 }
 if(!maxHpDelta&&!maxStaminaDelta)return unchanged;
 if(!uint(maxHpDelta)||!uint(maxStaminaDelta)||!uint(h.maxHp+maxHpDelta)||!uint(oldStamina+maxStaminaDelta))
  throw Error('invalid embodied health correction');
 h.maxHp+=maxHpDelta;
 h.hp+=maxHpDelta;
 if(maxStaminaDelta){
  h.maxStamina=oldStamina+maxStaminaDelta;
  h.stamina=(h.stamina??0)+maxStaminaDelta;
 }
 return {basis,maxHpDelta,maxStaminaDelta};
}
