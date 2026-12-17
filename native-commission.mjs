// Shared shape rule for finite ordinary native commissions. No dependency on a native owner or registry.
const own=(x,k)=>!!x&&Object.hasOwn(x,k);
const only=(x,keys)=>x!==null&&typeof x==='object'&&!Array.isArray(x)&&[Object.prototype,null].includes(Object.getPrototypeOf(x))&&Object.keys(x).every(k=>keys.includes(k));
export function commissionedNative(s,t){
  const keys=['arcaneUse','martialUse','runicUse','soulAccess','dimensionalUse','transmutationUse','mysticismUse','covenantUse','godhoodUse'],native=keys.filter(k=>own(t,k));
  if(native.length!==1||!t.context?.reward||!own(t.context,'actorId')||!t.opportunity||t.physical)return [];
  const key=native[0],p=t[key];
  const valid=key==='arcaneUse'?only(p,['spell','application'])&&!s.arcaneSpells?.[p.spell]?.sustained:
   key==='martialUse'?only(p,['law','technique','application']):
   key==='runicUse'?only(p,['site','application'])&&!s.runicSites?.[p.site]?.host:
   key==='soulAccess'?only(p,['law','minimum','su']):
   key==='dimensionalUse'?only(p,['law','application','anchor'])&&['weave','fold'].includes(p.application):
   key==='transmutationUse'?only(p,['law','application'])&&p.application==='cellular':
   key==='mysticismUse'?only(p,['law','site','mode'])&&(p.mode===undefined||p.mode==='manifestation'):
   key==='covenantUse'?only(p,['law','pact','mode'])&&p.mode==='cooperative':
   only(p,['law','domain','mode'])&&p.mode==='anchor';
  return valid?native:[];
 }
