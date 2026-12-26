import {otherworldOrigin} from './otherworld-origins.mjs';
import {otherworldWilling} from './otherworld-society.mjs';
import {isPersonified,unpersonified} from './species.mjs';
import {beastBand} from './beast-ranks.mjs';

// Some guardians could already speak. Awakening is a distinct path for
// an individual, irrespective of anatomy, territory or native discipline.
export const speakingBeast=(s,id)=>!!s.actors[id]?.wildlife&&!s.otherworld?.[id]?.released&&
 (s.otherworld?.[id]?.restored===true||otherworldOrigin(s,id)?.voice===true||isPersonified(s.actors[id])||!!s.creatureTerritories?.[id]||beastBand(s,id)>=1);

// Existing agreements survive. Handling privileges end with awakening,
// just as they do with personification, without rewriting their receipts.
export const handleableBeast=(s,id)=>unpersonified(s.actors[id])&&!beastBand(s,id)&&!otherworldOrigin(s,id);

export function willingBeast(s,id,listener){
 if(otherworldOrigin(s,id))return otherworldWilling(s,id,listener);
 if(!beastBand(s,id)||!s.actors[id]?.agency)return true;
 const n=s.actors[id].agency,r=n.relationships[listener];
 if((r?.fear??0)>40||(r?.trust??0)-(r?.resentment??0)<-10)return false;
 const last=n.memory.findLast(m=>m.actorId===listener&&['attacked-hit','attacked-miss','accepted-apology'].includes(m.outcome));
 return !last||last.outcome==='accepted-apology';
}
