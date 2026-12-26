import {createHash} from 'node:crypto';
// A carrier is a delivery choice, never another enrollment, spell or pool.
// Native owners still build, validate and pay for the original application.
import {weaponSkill} from './weapon-training.mjs';

export const bodilyImpact=tempo=>({quick:6,committed:12,heavy:18})[tempo];
const sources=new Map(Object.entries({
 martialStrike:'martial',arcaneCast:'arcane',soulCast:'soul',spatialCast:'dimensional',
 runicCast:'runic',genesisCombat:'transmutation',sacredCast:'mysticism'
}));
export function contactSource(base){
 for(const [key,system] of sources)if(Object.hasOwn(base,key))return {system,input:base[key]};
}
// A fresh proposal includes the exact contact in its existing grant ID.
// A change of carrier, item, partner, technique or intensity needs consent.
export function covenantContactId(t,revision){
 const c=t.combat,u=t.covenantUse;
 const signature=[t.context.actorId,t.location,u?.pact,u?.mode,c.opponent,c.tempo,c.investment??1,c.imbue,
  c.boundWeapon,c.style?.fact,c.style?.move,revision];
 if(c.followUp)signature.push(c.followUp);
 return 'covenant-combat-i'+createHash('sha256').update(JSON.stringify(signature)).digest('hex').slice(0,32)+'-'+revision;
}
export function withinContact(s,a,b){
 const from=s.actors[a].combatCoordinates,to=s.actors[b]?.combatCoordinates;
 return !from&&!to||!!from&&!!to&&Math.hypot(from.x-to.x,from.y-to.y)<=2;
}
export function carrierChoice(carrier){return carrier==='weapon'||carrier==='unarmed';}
export function contactChoice(base,carrier){
 const source=contactSource(base),x=source?.input;
 if(!carrierChoice(carrier)||!x||!x.opponent||Object.keys(base).length!==1)return false;
 return !['opponents','weapon','powered','outputCap','projection','outlet','relay','network','chorus',
  'authority','embodiment','embodiedWard'].some(k=>Object.hasOwn(x,k));
}
export function application(t){
 return t.martialUse?.application??t.arcaneUse?.application??t.soulAccess?.form??t.dimensionalUse?.application??
  t.runicUse?.application??t.transmutationUse?.application??t.covenantUse?.mode??t.mysticismUse?.mode;
}
function local(s,t){
 const c=t.combat;
 if(s.embodiedAscension!==true||c?.kind!=='strike'||c.scaling!=='native'||!bodilyImpact(c.tempo)||
    (c.reach??2)>2||['forceCap','outputCap','reinforcement','fatal','injury','weaponPower','naturalForm','hunterKit'].some(k=>Object.hasOwn(c,k)))return false;
 if(t.martialUse)return !t.martialUse.scope&&!s.martialTechniques?.[t.martialUse.technique]?.personalBlade&&
  (c.weapon?['strike','thrust','cut','slash']:['strike','punch','kick','elbow','knee','palm']).includes(application(t));
 if(t.arcaneUse)return Object.keys(t.arcaneUse).every(k=>['spell','application'].includes(k))&&
   !s.arcaneSpells[t.arcaneUse.spell]?.sustained&&!!t.arcaneUse.application;
 if(t.soulAccess)return !t.soulAccess.trait&&!t.soulAccess.chorus&&t.soulAccess.form==='incarnation';
 if(t.dimensionalUse)return !t.dimensionalUse.authority&&['weave','fold'].includes(application(t));
 if(t.runicUse)return Object.keys(t.runicUse).every(k=>['site','application'].includes(k))&&!s.runicSites[t.runicUse.site]?.host;
 if(t.transmutationUse)return application(t)==='metamorphic';
 if(t.covenantUse)return !c.repeatable&&t.context.uses<=1&&['cooperative','embodiment'].includes(application(t));
 return t.mysticismUse?.mode==='manifestation'&&!t.mysticismUse.embodiment;
}
export function validImbuement(s,t){
 const c=t.combat;
 return carrierChoice(c.imbue)&&local(s,t)&&c.requires?.includes('movement')&&c.requires.includes('grip')&&
  (c.imbue==='weapon'?c.weapon===true&&typeof c.boundWeapon==='string'&&!!weaponSkill(s,c.boundWeapon):
   !Object.hasOwn(c,'weapon')&&!Object.hasOwn(c,'boundWeapon'));
}
export function attachCarrier(s,a,t,carrier){
 const c=t.combat;
 if(!c||c.weapon||c.imbue)return false;
 c.imbue=carrier;
 if(carrier==='weapon'){
  c.weapon=true;
  c.boundWeapon=s.goods?.equipment?.[a]?.weapon;
 }
 c.requires=[...new Set([...(c.requires??[]),'movement','grip'])];
 if(!validImbuement(s,t))return false;
 t.context.description+=' · '+(c.weapon?'weapon':'unarmed')+' contact';
 return true;
}
// Derive alternatives from the actor's own candidates only. Availability,
// disclosed opponents and actual cost still go through the ordinary planner.
export function contactChoices(s,a,options){
 if(!s.embodiedAscension||!s.actors[a]?.living?.health?.stamina)return options;
 const armed=weaponSkill(s,s.goods?.equipment?.[a]?.weapon);
 const choices=[];
 for(const base of options){
  choices.push(base);
  if(!contactChoice(base,'unarmed'))continue;
  const {input,system}=contactSource(base);
  if(!withinContact(s,a,input.opponent)||input.manifestation||input.field||input.array||
     system==='soul'&&input.form!=='incarnation'||system==='mysticism'&&input.mode&&input.mode!=='manifestation'||
     system==='martial'&&!['punch','kick','strike','cut','thrust'].includes(input.application))continue;
  if(system!=='martial'||!['cut','thrust'].includes(input.application))choices.push({...base,imbue:'unarmed'});
  if(armed&&(system!=='martial'||!['kick','punch'].includes(input.application)))choices.push({...base,imbue:'weapon'});
 }
 return choices;
}
