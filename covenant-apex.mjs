import {architectureCondition} from './native-trauma.mjs';
import {applyIntrinsicDurability} from './native-durability.mjs';
import {artifactSpiritActive} from './runic-host.mjs';
import {personalGuardian} from './covenant-middle.mjs';
import {independentSpiritWard} from './spirit-evolution.mjs';
import {covenantAuthorityResistance} from './covenant-identity.mjs';
import {covenantAscension,innateCovenant} from './covenant-refinement.mjs';
// Native apex Covenant. Persistent regional resonance, shared world scopes, independent spirit consent.
import {scopeLeaves,scopeContains,regionAt,worldAnnihilated,annihilatedLocation} from './world-scope.mjs';
import {prepareTravel,validRouteCompletion} from './travel-law.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k),rec=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),only=(o,ks)=>rec(o)&&Object.keys(o).every(k=>ks.includes(k));
const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b,MAX=Number.MAX_SAFE_INTEGER;
const live=(s,a)=>!!s.actors[a]?.living&&s.actors[a].living.health.hp>0&&!s.lifecycles?.[a]?.death&&artifactSpiritActive(s,a);
const rank=(s,a)=>s.covenant?.[a]?.proofs.length??0,known=(s,a,f)=>s.actors[a]?.knowledge.includes(f);
const network=(s,k)=>s.covenantNetworks?.[k],pact=(s,k)=>s.covenantPacts?.[k];
const level={region:13,world:14,realm:15};
const effects=['assert-spirit-domain','manifest-world-covenant','manifest-realm-covenant','unmake-resonance'];
const processionKinds=effects.slice(0,3);
const proofs=['sovereignty','world-manifestation','realm-manifestation'];
const keys=['sovereignScope','worldManifestation','realmManifestation'];
export const apexNames=['Spiritual Sovereignty','World Covenant Manifestation','Primordial Covenant Authority'];
export const apexProofs=proofs;
export const apexPrinciples=['sovereignty','world-manifestation','realm-manifestation'];
export function withApexCovenant(l){if(l.maxGrade!==12)throw Error('invalid apex Covenant builder');return {...structuredClone(l),maxGrade:15};}
export const apexNexusRequirements=Object.freeze([{chamber:11,node:108,link:144},{chamber:12,channel:96,node:132,link:216},{core:1,facet:12,axis:8,channel:96,node:144,link:264,chamber:12,sovereignty:1}].map(Object.freeze));
export function apexCovenantReady(l,m,n){const requirements=apexNexusRequirements[n-13];return !!requirements&&Object.entries(requirements).every(([group,count])=>m.open.filter(k=>l.positions[k]?.group===group).length>=count);}
// The fully evolved Throne can sustain its existing sovereign lattice through
// consenting spirits stationed in covered regions. It cannot found a remote
// network, cross a silent/rival field, or substitute for a missing partner.
function sovereignParticipant(s,n,a){
 if(!live(s,a))return false;
 const loc=s.actors[a].location;if(annihilatedLocation(s,loc))return false;if(loc===n.location)return true;
 const m=s.covenant?.[n.owner],l=s.covenantLaws?.[m?.law],key=m?.integration,home=covenantField(s,n.location),away=covenantField(s,loc);
 return a!==n.owner&&network(s,key)===n&&rank(s,n.owner)>=14&&innateCovenant(s,n.owner,l,'throne-of-ten-thousand-spirits','network')&&(m.evolutions?.['throne-of-ten-thousand-spirits']?.length??0)===2&&home?.mode==='resonant'&&away?.mode==='resonant'&&home.owner===n.owner&&away.owner===n.owner&&home.network===key&&away.network===key&&home.scope===away.scope&&[m.worldManifestation,m.realmManifestation].includes(home.scope)&&known(s,a,s.worldScopes[home.scope]?.fact);
}
function operational(s,n,end){return !!n?.state?.formed&&n.state.uses>0&&live(s,n.owner)&&s.actors[n.owner].location===n.location&&!annihilatedLocation(s,n.location)&&n.pacts.every(k=>{const p=pact(s,k);return p?.state?.status==='fulfilled'&&p.state.channeled&&p.state.until>=end&&own(n.state.joined,k)&&sovereignParticipant(s,n,p.spirit);});}
function effectTarget(s,k,n){const t=s.targets[k],p=t?.covenant;return p&&effects.includes(p.kind)&&p.network===n?t:null;}
const inScope=(s,outer,inner)=>scopeLeaves(s,inner).length>0&&scopeLeaves(s,inner).every(k=>scopeLeaves(s,outer).includes(k));
// The partners consent to a specific personal expression and actual route,
// not a generic permission to transport or command them. The ordinary
// travel owner still checks disclosure, health, terrain and destination.
const textLabel=(x,max)=>typeof x==='string'&&x.trim().length>0&&x.length<=max;
const passageRoutes=x=>[x.route,...(x.applications??[]).map(v=>v.route)];
function passageDesign(s,x,scope){const validRoute=key=>{const t=s.targets[key];return typeof key==='string'&&!!t?.travel?.requiresCompletion&&!t.secret&&!t.opportunity&&validRouteCompletion(s,t)&&scopeContains(s,scope,t.location)&&scopeContains(s,scope,t.travel.to);};return only(x,['name','appearance','route','applications','ward'])&&textLabel(x.name,80)&&textLabel(x.appearance,240)&&validRoute(x.route)&&(!own(x,'ward')||['kinetic','magical'].includes(x.ward))&&(!own(x,'applications')||Array.isArray(x.applications)&&x.applications.length>0&&x.applications.length<=6&&x.applications.every(v=>only(v,['name','route'])&&textLabel(v.name,80)&&validRoute(v.route))&&new Set(passageRoutes(x)).size===passageRoutes(x).length);}
const samePassage=(x,y)=>x?.name===y?.name&&x?.appearance===y?.appearance&&x?.route===y?.route&&x?.ward===y?.ward&&JSON.stringify(x?.applications??[])===JSON.stringify(y?.applications??[]);
// A revised Procession adds routes to a previously demonstrated foundation.
 // The exact revised mission is still what each spirit must approve.
function processionRevision(s,p){
 if(!own(p,'foundation'))return true;
 const root=s.targets[p.foundation]?.covenant,x=root?.expression,y=p.expression;
 return typeof p.foundation==='string'&&processionKinds.includes(root?.kind)&&!own(root,'foundation')&&root.law===p.law&&root.network===p.network&&inScope(s,p.subject,root.subject)&&passageDesign(s,x,p.subject)&&passageDesign(s,y,p.subject)&&x.name===y.name&&x.appearance===y.appearance&&x.route===y.route&&x.ward===y.ward&&(y.applications?.length??0)>(x.applications?.length??0)&&(x.applications??[]).every(v=>y.applications.some(z=>z.route===v.route&&z.name===v.name));
}
const processionMission=(s,a,k)=>{const p=s.targets[k]?.covenant,n=network(s,p?.network);return processionKinds.includes(p?.kind)&&n?.owner===a&&passageDesign(s,p.expression,p.subject)&&processionRevision(s,p)?p:null;};
const processionRoot=(s,a,k)=>processionMission(s,a,k)?.foundation??k;
function validProcessions(s,a,l,m){
 if(!own(m,'personalProcessions'))return true;
 return s.embodiedAscension===true&&!!l.refinementLaw&&rank(s,a)>=13&&rec(m.personalProcessions)&&Object.keys(m.personalProcessions).length>0&&Object.entries(m.personalProcessions).every(([k,x])=>{
  const p=processionMission(s,a,k);
  if(!p||rank(s,a)<level[s.worldScopes[p.subject]?.kind]||own(p,'foundation')||p.law!==m.law||!only(x,['crossings','routes','designs'])||!int(x.crossings,0,MAX)||!rec(x.routes))return false;
  const designs=x.designs??[];
  if(own(x,'designs')&&(!Array.isArray(designs)||!designs.length||!x.crossings||new Set(designs).size!==designs.length||!designs.every(id=>{const d=processionMission(s,a,id);return d?.foundation===k&&rank(s,a)>=level[s.worldScopes[d.subject]?.kind];})))return false;
  const routes=new Set([k,...designs].flatMap(id=>passageRoutes(processionMission(s,a,id).expression)));
  return Object.entries(x.routes).every(([route,n])=>routes.has(route)&&int(n,1,x.crossings))&&Object.values(x.routes).reduce((n,v)=>n+v,0)<=x.crossings;
 });
}
function passageHistory(s,f){const p=f.passage,mission=processionMission(s,f.owner,p.mission),root=mission&&processionRoot(s,f.owner,p.mission),record=s.covenant[f.owner]?.personalProcessions?.[root];return record&&(!mission.foundation||record.designs?.includes(p.mission))?record:null;}
// Broader Processions share one finite passage ledger at the conducting network's region.
// Worldbound souls can sustain one additional crossing, never additional spirit consent.
const ordinaryCrossings=g=>2+g-13;
function passageLimit(s,a,scope){const g=level[s.worldScopes[scope]?.kind]??13,m=s.covenant?.[a],l=s.covenantLaws?.[m?.law];return ordinaryCrossings(g)+(g>=14&&innateCovenant(s,a,l,'worldbound-covenant-soul','sovereignty')?1:0);}
function validPassage(s,f){const p=f.passage;return f.mode==='resonant'&&s.embodiedAscension===true&&!!s.covenantLaws[network(s,f.network)?.law]?.refinementLaw&&only(p,['name','appearance','route','applications','ward','until','remaining','crossings','mission'])&&(!own(p,'mission')||!!processionMission(s,f.owner,p.mission)&&processionMission(s,f.owner,p.mission).network===f.network&&processionMission(s,f.owner,p.mission).subject===f.scope&&samePassage(p,processionMission(s,f.owner,p.mission).expression)&&passageHistory(s,f)?.crossings===p.crossings)&&passageDesign(s,{name:p.name,appearance:p.appearance,route:p.route,...(p.ward?{ward:p.ward}:{}),...(p.applications?{applications:p.applications}:{})},f.scope)&&int(p.until,1,MAX)&&p.until-s.time<=180&&int(p.remaining,0,passageLimit(s,f.owner,f.scope))&&int(p.crossings,0,MAX);}
// A local field conducts the same ledger only while its owner, scope and network
// still match the anchor. Rival replacement or silence cuts that route off.
function passageAt(s,region){const f=s.covenantFields?.[region],n=network(s,f?.network);if(f?.mode!=='resonant'||!n)return null;const anchor=regionAt(s,n.location),source=s.covenantFields?.[anchor];return source?.passage&&source.mode==='resonant'&&source.owner===f.owner&&source.network===f.network&&source.scope===f.scope?{region:anchor,field:source}:null;}
export function prepareCovenantPassage(s,a,targetId,t,through,travellers=1){
 const ledger=passageAt(s,regionAt(s,t.location)),f=ledger?.field,p=f?.passage,n=f&&network(s,f.network),actor=s.actors[a];
 if(!p||!passageRoutes(p).includes(targetId)||!int(travellers,1,2)||p.remaining<travellers||p.crossings>MAX-travellers||p.until<=s.time||!live(s,a)||actor.location!==t.location||!validPassage(s,f)||s.targets[targetId]!==t||s.targets[t.travel.requiresCompletion].progress>0||!operational(s,n,s.time+t.travel.seconds)||p.until-s.time<t.travel.seconds||passageAt(s,regionAt(s,t.travel.to))?.region!==ledger.region)return null;
 const {requiresCompletion,...route}=t.travel,travel=prepareTravel(actor,{...t,travel:route},s,{manifested:true});if(travel.reason||p.until-s.time<travel.action.seconds||!operational(s,n,s.time+travel.action.seconds))return null;
 // A procession spends one crossing for each person. Its spirits and field
 // must support the whole loaded trip, including the initial lift.
 if(through!==undefined&&(!int(through,1,MAX-s.time)||p.until-s.time<through||!operational(s,n,s.time+through)))return null;
 return {...travel,covenantPassage:{...(travellers===2?{travellers}:{}),region:ledger.region,network:f.network,route:targetId,name:p.applications?.find(x=>x.route===targetId)?.name??p.name}};
}
export function consumeCovenantPassage(s,receipt){
 const f=s.covenantFields[receipt.region],p=f.passage,count=receipt.travellers??1;
 if(!int(count,1,2)||p.remaining<count||p.crossings>MAX-count)throw Error('covenant passage exhausted');
 p.remaining-=count;p.crossings+=count;
 if(p.mission){
  const record=passageHistory(s,f);
  record.crossings+=count;
  record.routes[receipt.route]=(record.routes[receipt.route]??0)+count;
 }
 return {...receipt,remaining:p.remaining,crossings:p.crossings,...(p.mission?{manifestation:processionRoot(s,f.owner,p.mission),approvedDesign:p.mission,routeDemonstrations:passageHistory(s,f).routes[receipt.route]}:{})};
}
export function covenantManifestationPresence(s,a,seconds=0){const m=s.covenant?.[a],f=passageAt(s,regionAt(s,s.actors[a]?.location))?.field,p=f?.passage;if(!m||f?.owner!==a||!p?.remaining||p.until<=s.time||p.until-s.time<seconds||!validPassage(s,f)||m.integration!==f.network||!operational(s,network(s,f.network),s.time+seconds)||!m.cru)return null;const mature=p.crossings>0;return {foundation:p.name,control:mature?4:2,strainRelief:mature?2:1,outputPercent:mature?12:6,...(p.ward?{ward:p.ward}:{}),until:p.until};}
export function covenantField(s,loc){const region=regionAt(s,loc);return worldAnnihilated(s,region)?undefined:s.covenantFields?.[region];}
// Sovereign amplification belongs to the actual conducting scope, not the
// owner's nominal grade or a remote grant in isolation. Ordinary network
// permissions remain valid under their own law if this field is severed.
export function covenantSovereignConduction(s,a,key,seconds){
 const m=s.covenant?.[a],l=s.covenantLaws?.[m?.law],n=network(s,key),loc=s.actors[a]?.location,f=covenantField(s,loc),g=level[s.worldScopes?.[f?.scope]?.kind];
 return s.embodiedAscension===true&&l?.refinementLaw&&m.integration===key&&n?.owner===a&&f?.owner===a&&f.network===key&&f.mode==='resonant'&&g&&rank(s,a)>=g&&scopeContains(s,f.scope,loc)&&operational(s,n,s.time+seconds)?g:0;
}
// A completed realm network distributes preparatory resonance through its
// opened chambers. Only live local members in that actual field benefit;
// elapsed time is still paid by the independently acting participant.
export function covenantNetworkTempo(s,a,seconds,key){
 const f=covenantField(s,s.actors[a]?.location),n=network(s,f?.network),m=s.covenant?.[n?.owner],l=s.covenantLaws?.[m?.law];
 if(s.embodiedAscension!==true||!l?.refinementLaw||f?.mode!=='resonant'||f.owner!==n?.owner||m.integration!==f.network||key&&key!==f.network||!operational(s,n,s.time+seconds)||a!==n.owner&&!n.pacts.some(k=>pact(s,k).spirit===a))return seconds;
 const r=rank(s,n.owner),chambers=m.open.filter(k=>l.positions[k]?.group==='chamber').length;
 const realm=r===15&&m.realmManifestation&&f.scope===m.realmManifestation;
 const world=r>=14&&m.worldManifestation&&f.scope===m.worldManifestation;
 // The congenital Throne conducts a fresh grant through an already
 // attained sovereign field earlier than ordinary realm distribution.
 // It never creates a grant, moves a spirit, or accelerates study.
 const throne= r>=13&&innateCovenant(s,n.owner,l,'throne-of-ten-thousand-spirits','network');
 const evolved=throne?(m.evolutions?.['throne-of-ten-thousand-spirits']?.length??0):0;
 if(!realm&&!world&&(!throne||![m.sovereignScope,m.worldManifestation,m.realmManifestation].includes(f.scope)))return seconds;
 // World attainment opens a distinct intermediate conducting topology.
 // The inherited Throne retains an earlier regional route and an extra
 // world conductor, without reducing the spirit's grant expenditure.
 const parallel=realm?Math.max(1,Math.floor(chambers/3)):world?Math.max(1,Math.floor(chambers/6))+(throne?1:0):2;
 return Math.max(1,Math.ceil(seconds/(parallel+evolved)));
}
export function validateApexActor(s,a,l,m){const r=rank(s,a);if(l.maxGrade<15)return ![...keys,'personalProcessions'].some(k=>own(m,k));
 if(!validProcessions(s,a,l,m))return false;
 for(const [i,k] of keys.entries()){const scope=s.worldScopes?.[m[k]],kind=['region','world','realm'][i];if(own(m,k)?r<13+i||scope?.kind!==kind||!m.integration||!known(s,a,scope.fact):r>=13+i)return false;}
 if(r>=14&&!inScope(s,m.worldManifestation,m.sovereignScope)||r>=15&&!inScope(s,m.realmManifestation,m.worldManifestation))return false;
 return true;}
export function validateCovenantFields(s){
 for(const k of ['covenantFields','covenantSovereignPermissions'])if(own(s,k)&&!rec(s[k]))throw Error('invalid Covenant field registry');
 for(const [k,x] of Object.entries(s.covenantFields??{})){const n=network(s,x?.network),scope=s.worldScopes?.[x?.scope];
 if(!only(x,['owner','network','scope','mode','shelter','passage'])||own(x,'passage')&&(k!==regionAt(s,n?.location)||!validPassage(s,x))||own(x,'shelter')&&(x.shelter!==true||x.mode!=='resonant')||s.worldScopes?.[k]?.kind!=='region'||!scope||!inScope(s,x.scope,k)||!n||n.owner!==x.owner||s.covenantLaws?.[n.law]?.maxGrade!==15||!n.state?.uses||rank(s,x.owner)<level[scope.kind]||!['resonant','silent'].includes(x.mode)||x.mode==='silent'&&scope.kind==='region')throw Error('invalid Covenant field');}
 for(const [k,d] of Object.entries(s.covenantSovereignPermissions??{})){const n=network(s,k);if(!n||s.covenantLaws?.[n.law]?.maxGrade!==15||!rec(d)||!n.state?.uses)throw Error('invalid sovereign permissions');
 for(const [j,x] of Object.entries(d)){const p=pact(s,j),t=effectTarget(s,x?.target,k);if(!n.pacts.includes(j)||!own(n.state.joined,j)||!only(x,['target','until','source'])||!t||typeof x.source!=='string'||x.source!==n.location&&!regionAt(s,x.source)||!int(x.until,1,p?.state?.until)||x.until-s.time>120)throw Error('invalid sovereign permission');}}
}
export const apexKinds=[...effects,'authorize-sovereignty','revoke-sovereignty'];
export function validateApexTarget(s,l,t){const p=t.covenant,k=p.kind,n=network(s,p.network),base=['law','kind','seconds','dc','network'];let ok=l.maxGrade===15&&n?.law===p.law&&p.seconds>=4;
 if(k==='authorize-sovereignty')ok=ok&&only(p,[...base,'target'])&&!!effectTarget(s,p.target,p.network)&&(n.location===t.location||!!regionAt(s,t.location));
 else if(k==='revoke-sovereignty')ok=ok&&only(p,base);
 else {const x=s.worldScopes?.[p.subject];ok=ok&&only(p,[...base,'subject','shelter','expression','foundation'])&&(!own(p,'foundation')||processionKinds.includes(k)&&own(p,'expression')&&processionRevision(s,p))&&(!own(p,'expression')||processionKinds.includes(k)&&!!l.refinementLaw&&passageDesign(s,p.expression,p.subject))&&(!own(p,'shelter')||p.shelter===true&&k!=='unmake-resonance')&&p.seconds>=12&&!!x&&scopeContains(s,p.subject,t.location)&&n.location===t.location&&(k==='assert-spirit-domain'?x.kind==='region':k==='manifest-world-covenant'?x.kind==='world':k==='manifest-realm-covenant'?x.kind==='realm':x.kind!=='region');}
 if(!ok)throw Error('invalid apex Covenant target');}
function contested(s,a,scope,end){const leaves=scopeLeaves(s,scope).filter(k=>!worldAnnihilated(s,k));let dc=12+(s.worldScopes[scope].resistance??0);const rivals=new Set();
 for(const k of leaves){const x=s.covenantFields?.[k];dc=Math.max(dc,12+(s.worldScopes[k].resistance??0));if(x&&x.owner!==a&&operational(s,network(s,x.network),end)){rivals.add(x.owner);dc=Math.max(dc,15+3*(rank(s,x.owner)-12)+(s.worldScopes[k].resistance??0)+covenantAuthorityResistance(s,x.owner));}}
 return {dc:dc+Math.min(4,Math.max(0,rivals.size-1)),rivals:[...rivals].sort()};}
export function prepareApexCovenant(s,q,t,l,m,plan,spend,certain,ready){
 const a=q.actorId,p=plan.p,k=p.kind,r=rank(s,a),n=network(s,p.network),end=s.time+plan.action.seconds,bad={reason:'covenant-capability'},gate=v=>r>=v-1&&(r>=v||ready(l,m,v)),j=n?.pacts.find(k=>pact(s,k)?.spirit===a),d=s.covenantSovereignPermissions?.[p.network];
 if(l.maxGrade!==15||!n||!known(s,a,n.fact))return bad;
 if(k==='revoke-sovereignty')return j&&own(d,j)?certain({sovereignNetwork:p.network,revokeSovereign:j}):bad;
 if(!operational(s,n,end)||s.actors[a].location!==t.location||k!=='authorize-sovereignty'&&t.location!==n.location)return bad;
 if(k==='authorize-sovereignty'){const target=effectTarget(s,p.target,p.network);if(!j||!sovereignParticipant(s,n,a)||!target||rank(s,n.owner)<12||!known(s,a,s.worldScopes[target.covenant.subject]?.fact)||d?.[j]?.until>s.time||s.time>MAX-plan.action.seconds-120)return bad;
 const until=Math.min(end+120,...n.pacts.map(k=>pact(s,k).state.until));if(until<end+target.covenant.seconds)return bad;
 return spend(10,3,{sovereignNetwork:p.network,sovereignPermit:{j,target:p.target,until,source:t.location},action:{...plan.action,cost:5}});}
 const scope=p.subject,x=s.worldScopes?.[scope],leaves=scopeLeaves(s,scope).filter(k=>!worldAnnihilated(s,k)),silent=k==='unmake-resonance',nGrade=x&&level[x.kind];
 if(a!==n.owner||m.integration!==p.network||s.targets[q.targetId]!==t||!x||!known(s,a,x.fact)||!leaves.length||s.embodiedAscension===true&&leaves.some(k=>!known(s,a,s.worldScopes[k].fact))||!gate(nGrade)||silent&&r<nGrade||typeof q.targetId!=='string'||!n.pacts.every(j=>d?.[j]?.target===q.targetId&&d[j].until>=end&&d[j].source===s.actors[pact(s,j).spirit].location))return bad;
 if(x.kind==='world'&&(!m.sovereignScope||!inScope(s,scope,m.sovereignScope))||x.kind==='realm'&&(!m.worldManifestation||!inScope(s,scope,m.worldManifestation)||Object.keys(s.worldScopes).filter(k=>s.worldScopes[k].parent===scope&&!worldAnnihilated(s,k)&&scopeLeaves(s,k).some(j=>!worldAnnihilated(s,j))).length<2))return bad;
 if(p.expression&&(s.embodiedAscension!==true||r<nGrade||!passageDesign(s,p.expression,scope)||!passageRoutes(p.expression).every(key=>known(s,a,s.targets[key].travel.knowledge??x.fact))||s.time>MAX-plan.action.seconds-180||leaves.some(k=>{const p=passageAt(s,k)?.field.passage;return p?.remaining&&p.until>s.time;})))return bad;
 if(!silent&&!p.expression&&leaves.every(k=>{const f=s.covenantFields?.[k];return f?.owner===a&&f.mode==='resonant'&&f.scope===scope&&f.network===p.network&&!!f.shelter===!!p.shelter&&(!p.expression||samePassage(f.passage,p.expression)&&f.passage.remaining&&f.passage.until>s.time);})||silent&&leaves.every(k=>s.covenantFields?.[k]?.mode==='silent'))return bad;
 const c=contested(s,a,scope,end),cost=x.kind==='region'?36:x.kind==='world'?46:58;
 const previous=s.covenantFields?.[regionAt(s,n.location)],root=p.foundation??q.targetId,remembered=m.personalProcessions?.[root],legacy=previous?.owner===a&&previous.network===p.network&&!previous.passage?.mission&&samePassage(previous.passage,p.expression)?previous.passage:null;
 const crossings=remembered?.crossings??legacy?.crossings??0;
 if(p.expression&&(crossings===MAX||p.foundation&&(!processionRevision(s,p)||!remembered?.crossings)))return bad;
 // All routes share one stock of crossings across the whole field. Fund
 // it once at this scope's output, retaining any inherited extra crossing.
 const design=p.expression?12+4*(p.expression.applications?.length??0)+(p.expression.ward?8:0):0;
 const passageCost=design&&l.studyRequirements?.communication>=28800
  ?Math.max(design,Math.ceil(design*covenantAscension(s,l,m,nGrade)*ordinaryCrossings(nGrade)/4)):design;
 return spend((silent?cost+4:cost)+passageCost,(x.kind==='region'?10:x.kind==='world'?14:18)+(p.expression?2:0),{sovereignNetwork:p.network,consumeSovereign:true,fieldEffect:{scope,mode:silent?'silent':'resonant',regions:leaves,rivals:c.rivals,...(p.shelter?{shelter:true}:{}),...(p.expression?{passage:{...p.expression,until:Math.min(end+180,...n.pacts.map(k=>pact(s,k).state.until)),remaining:passageLimit(s,a,scope),crossings,mission:q.targetId}}:{})},proof:!silent&&r===nGrade-1?proofs[nGrade-13]:null,modifier:plan.modifier+12+2*(r-12),action:{...plan.action,cost:x.kind==='region'?18:x.kind==='world'?28:40,dc:Math.max(plan.action.dc,c.dc)}});
}
export function consumeSovereignPermission(s,p){if(p.consumeSovereign)delete s.covenantSovereignPermissions[p.sovereignNetwork];}
export function applyApexCovenant(s,a,m,p){
 if(p.leave&&own(s.covenantSovereignPermissions,p.networkId))delete s.covenantSovereignPermissions[p.networkId];
 if((p.withdraw||p.settle)&&p.pactId)for(const [k,n] of Object.entries(s.covenantNetworks??{}))if(n.pacts.includes(p.pactId)&&own(s.covenantSovereignPermissions,k))delete s.covenantSovereignPermissions[k];
 if(p.revokeSovereign)delete s.covenantSovereignPermissions[p.sovereignNetwork][p.revokeSovereign];
 if(p.sovereignPermit){const {j,...x}=p.sovereignPermit,d=(s.covenantSovereignPermissions??={});(d[p.sovereignNetwork]??={})[j]=x;}
 if(p.fieldEffect){const x=p.fieldEffect,d=s.covenantFields??={};if(x.passage?.mission){const records=m.personalProcessions??={},mission=x.passage.mission,root=processionRoot(s,a,mission),record=records[root]??={crossings:x.passage.crossings,routes:{}};if(root!==mission&&!(record.designs??=[]).includes(mission))record.designs.push(mission);}for(const k of x.regions)d[k]={owner:a,network:p.sovereignNetwork,scope:x.scope,mode:x.mode,...(x.shelter?{shelter:true}:{}),...(x.passage&&k===regionAt(s,network(s,p.sovereignNetwork).location)?{passage:structuredClone(x.passage)}:{})};if(p.proof)m[keys[proofs.indexOf(p.proof)]]=x.scope;}
}
export function apexCovenantView(s,a,l,m){const loc=s.actors[a].location,region=regionAt(s,loc),field=covenantField(s,loc);
 return {...(covenantManifestationPresence(s,a)?{activeManifestationPresence:covenantManifestationPresence(s,a)}:{}),...(m?.personalProcessions?{personalProcessions:Object.entries(m.personalProcessions).map(([mission,record])=>({mission,...structuredClone(processionMission(s,a,mission).expression),...structuredClone(record),approvedDesigns:(record.designs??[]).map(id=>({mission:id,...structuredClone(processionMission(s,a,id).expression)})),active:field?.owner===a&&!!field.passage?.mission&&processionRoot(s,a,field.passage.mission)===mission&&!!covenantManifestationPresence(s,a)}))}:{}),...(field?{localResonance:{region,mode:field.mode,...(known(s,a,s.worldScopes[region].fact)?{source:field.scope}: {})}}:{}),...(l?.maxGrade===15?{sovereignFields:Object.entries(s.covenantFields??{}).filter(([,x])=>x.owner===a).map(([region,x])=>({region,...x})),sovereignPermissions:Object.entries(s.covenantSovereignPermissions??{}).filter(([k])=>{const n=network(s,k);return n.owner===a||n.pacts.some(j=>pact(s,j).spirit===a);}).map(([network,permissions])=>({network,permissions:structuredClone(permissions)}))}:{})};}

// Autonomous spirits consider currently meaningful scope proposals. This is
// an agency decision filter, not a new restriction on the native permission law.
export function sovereignConsentRelevant(s,authorization){
 const p=authorization?.covenant;
 if(p?.kind!=='authorize-sovereignty')return true;
 const n=network(s,p.network),t=effectTarget(s,p.target,p.network),m=s.covenant?.[n?.owner],l=m&&s.covenantLaws[m.law],scope=t?.covenant.subject,x=s.worldScopes?.[scope],g=x&&level[x.kind];
 if(!n||!m||!l||!g||m.integration!==p.network||!known(s,n.owner,x.fact))return false;
 const r=rank(s,n.owner),silent=t.covenant.kind==='unmake-resonance',leaves=scopeLeaves(s,scope);
 if(r<g-1||r===g-1&&(!apexCovenantReady(l,m,g)||m.study[apexPrinciples[g-13]]!==(l.studyRequirements?.[apexPrinciples[g-13]]??l.study))||silent&&r<g||!leaves.length)return false;
 if(x.kind==='world'&&(!m.sovereignScope||!inScope(s,scope,m.sovereignScope))||x.kind==='realm'&&(!m.worldManifestation||!inScope(s,scope,m.worldManifestation)||Object.keys(s.worldScopes).filter(k=>s.worldScopes[k].parent===scope&&!worldAnnihilated(s,k)&&scopeLeaves(s,k).some(j=>!worldAnnihilated(s,j))).length<2))return false;
 // A previously established lower scope is not an automatic request to
 // overwrite a broader field. Reconsider only a genuine upcoming proof,
 // a lost/silent field, or an explicitly proposed silent manifestation.
 if(t.covenant.expression)return (!t.covenant.foundation||processionRevision(s,t.covenant)&&!!m.personalProcessions?.[t.covenant.foundation]?.crossings)&&r>=g&&s.embodiedAscension===true&&!!l.refinementLaw&&passageDesign(s,t.covenant.expression,scope)&&!leaves.some(k=>{const p=passageAt(s,k)?.field.passage;return p?.remaining&&p.until>s.time;});
 if(!silent&&r>=g&&leaves.every(k=>s.covenantFields?.[k]?.owner===n.owner&&s.covenantFields[k].mode==='resonant'&&!!s.covenantFields[k].shelter===!!t.covenant.shelter))return false;
 return !silent||leaves.some(k=>s.covenantFields?.[k]?.mode!=='silent');
}


// An earned, jointly established field supports the wielder's own
// defensive resonance. This spends only personal CRU and strain; it
// does not invoke a spirit, debit a pact or reuse a sovereign permission.
function covenantProtection(s,a,channel,t={},seconds=0){
 const m=s.covenant?.[a],l=s.covenantLaws?.[m?.law],loc=s.actors[a]?.location,f=covenantField(s,loc);
 const presence=covenantManifestationPresence(s,a,seconds);if(s.embodiedAscension!==true||channel!=='spiritual'&&presence?.ward!==channel||!l||rank(s,a)<13||f?.owner!==a||f.mode!=='resonant'||!operational(s,network(s,f.network),s.time+seconds)||m.integration!==f.network)return null;
 const links=m.open.filter(k=>l.positions[k]?.group==='link').length;
 const available=Math.max(0,m.cru-(t.committedContactCRU??0)),strain=Math.max(0,l.maxStrain-m.strain-(t.committedContactCovenantStrain??0));
 // A completed realm nexus distributes an interception across its
 // actually opened links and chambers, but still spends CRU and strain.
 const chambers=m.open.filter(k=>l.positions[k]?.group==='chamber').length,r=rank(s,a);
 const realm=l.refinementLaw&&r===15&&m.realmManifestation&&f.scope===m.realmManifestation;
 const world=l.refinementLaw&&r>=14&&m.worldManifestation&&f.scope===m.worldManifestation;
 // A World Covenant already distributes personal interception through
 // its opened chambers; Primordial Authority retains its deeper lattice.
 const parallel=realm?(1+Math.floor(links/6))*(1+Math.floor(chambers/3)):world?Math.max(1,Math.floor(chambers/6)):1;
 // The owner retains their greater personal reserve, but interception
 // follows the actual deployed field's native topology and scope.
 const scopeGrade=level[s.worldScopes[f.scope]?.kind]??13;
 const flow=covenantAscension(s,l,m,scopeGrade),baseEfficiency=Math.floor(Math.sqrt(flow))*parallel*(presence?.ward===channel&&f.passage.crossings>0?2:1);
 // Worldbound architecture conducts the owner's own interception more
 // efficiently, not a larger field or a second partner-funded shield.
 const worldbound=innateCovenant(s,a,l,'worldbound-covenant-soul','sovereignty');
 const evolved=worldbound?(m.evolutions?.['worldbound-covenant-soul']?.length??0):0;
 const efficiency=worldbound?baseEfficiency+Math.floor(baseEfficiency*(1+evolved)/2):baseEfficiency;
 const capacity=Math.min(Math.floor(links/4)*flow*parallel,available*2*efficiency,strain*12*efficiency);
 return {m,f,efficiency,distributed:parallel>1,capacity:l.studyRequirements?.communication>=28800?Math.floor(capacity*architectureCondition(s,a,'covenant')/100):capacity};
}
export function covenantProtectionCapacity(s,a,channel){
 const own=covenantProtection(s,a,channel)?.capacity;if(own)return own;
 const loc=s.actors[a]?.location;if(covenantField(s,loc)?.mode==='silent')return 0;
 const guardian=personalGuardian(s,a,channel)?.capacity;if(guardian)return guardian;
 const owner=shelterOwner(s,a,loc);
 return owner?covenantProtection(s,owner,channel)?.capacity??0:0;
}
// The established jointly held field may contest spiritual delivery while
// its actual pact network remains operational for the whole application.
// Pressure is bounded like other native fields, not an additional ward or
// independent spirit attack. A depleted personal conduit cannot exert it.
export function covenantFieldPressure(s,a,seconds,channel='spiritual'){
 const p=covenantProtection(s,a,channel,{},seconds);if(!p?.capacity)return 0;
 const l=s.covenantLaws[p.m.law];
 const scopeGrade=level[s.worldScopes[p.f.scope]?.kind]??13;
 const worldbound=scopeGrade>=14&&innateCovenant(s,a,l,'worldbound-covenant-soul','sovereignty');
 const inherited=worldbound?1:0,evolved=worldbound?(p.m.evolutions?.['worldbound-covenant-soul']?.length??0):0;
 // Earned Worldbound evolutions stabilise a stressed conducting field,
 // not its maximum authority. A completely strained or unfunded nexus
 // still cannot defend or conduct a contact (capacity above is zero).
 const remaining=(l.maxStrain-p.m.strain)/l.maxStrain;
 const control=remaining+remaining*(1-remaining)*evolved/2;
 return Math.floor((scopeGrade-10+inherited)*control);
}
// Shelter is an explicitly authorized property of the existing field, not
// a personal manifestation inherited by everyone standing in its scope.
// Share this donor lookup with the clash and incoming-damage owners.
function shelterOwner(s,a,loc){
 const f=covenantField(s,loc),owner=f?.owner,home=covenantField(s,s.actors[owner]?.location);
 return f?.mode==='resonant'&&f.shelter&&owner!==a&&live(s,a)&&live(s,owner)&&s.actors[a].location===loc&&scopeContains(s,f.scope,loc)&&home?.mode==='resonant'&&home.owner===owner&&home.network===f.network&&home.scope===f.scope?owner:null;
}
export function covenantShelterAuthority(s,a,loc,seconds,channel){
 const owner=shelterOwner(s,a,loc);if(!owner)return null;
 const pressure=covenantFieldPressure(s,owner,seconds,channel);
 if(!pressure)return null;
 const presence=covenantManifestationPresence(s,owner,seconds);
 return {owner,pressure,control:presence?.control??0,form:presence?'covenant-procession-shelter':'covenant-resonance-shelter'};
}
export function protectCovenantExposure(s,a,t,physical,success,contactStructure){
 const key=success?'onSuccess':'onFailure',e=physical?.[key];
 if(!t.combatImpact||t.location!==s.actors[a]?.location||!e?.damage)return {plan:physical};
 let p=covenantProtection(s,a,e.damageKind,t),protector=a;
 // A prepaid local guardian is a single alternative to an unfunded
 // sovereign ward, not an extra stacked shield or a second spirit action.
 if(!p?.capacity&&covenantField(s,t.location)?.mode!=='silent'){
  const g=personalGuardian(s,a,e.damageKind);
  if(g){
   // Do not spend the independently prepaid contact on damage already
   // stopped by the recipient's permanent native anatomy. Apply only
   // the residual portion here; the shared incoming owner settles the
   // actual intrinsic protection and injury exactly once afterwards.
   const residual=applyIntrinsicDurability(s,a,t,physical,success,contactStructure?.(),false).plan[key].damage;
   const absorbed=Math.min(residual,g.capacity);if(!absorbed)return {plan:physical};
   s.covenantPacts[g.pact].state.guardian.remaining--;
   return {plan:{...physical,[key]:{...e,damage:e.damage-absorbed,...(absorbed===e.damage?{injury:undefined,fatal:false}:{})}},report:{absorbed,cruSpent:0,strain:0,manifestation:g.name,guardian:true,pact:g.pact,spirit:g.spirit,remaining:g.remaining-1}};}
 }
 if(!p?.capacity){const owner=shelterOwner(s,a,t.location);if(owner){p=covenantProtection(s,owner,e.damageKind);protector=owner;}}
 if(!p?.capacity&&covenantField(s,t.location)?.mode!=='silent'){
  const g=independentSpiritWard(s,a,e.damageKind,t.location);
  if(g){const residual=applyIntrinsicDurability(s,a,t,physical,success,contactStructure?.(),false).plan[key].damage,absorbed=Math.min(residual,g.capacity);if(absorbed){g.ward.remaining=0;return {plan:{...physical,[key]:{...e,damage:e.damage-absorbed,...(absorbed===e.damage?{injury:undefined,fatal:false}:{})}},report:{absorbed,cruSpent:0,strain:0,manifestation:g.name,spirit:g.spirit,independentWard:true,remaining:0}};}}
 }
 if(!p?.capacity)return {plan:physical};
 const {m,f}=p;
 // As with a personal guardian, do not spend a mature realm field on
 // a contact already stopped by the recipient's intrinsic architecture.
 const residual=(p.distributed||s.covenantLaws[m.law]?.studyRequirements?.communication>=28800)?applyIntrinsicDurability(s,a,t,physical,success,contactStructure?.(),false).plan[key].damage:e.damage;
 const absorbed=Math.min(residual,p.capacity);if(!absorbed)return {plan:physical};
 const {cru,stress}=spendCovenantProtection(p,absorbed);
 return {plan:{...physical,[key]:{...e,damage:e.damage-absorbed,...(absorbed===e.damage?{injury:undefined,fatal:false}:{})}},report:{absorbed,cruSpent:cru,strain:stress,scope:f.scope,...(protector!==a?{protector,shelter:true}:{}),...(f.passage?.ward===e.damageKind?{manifestation:f.passage.name}:{})}};
}

// Territorial shelter intercepts one funded spiritual release before distribution.
function spendCovenantProtection(p,absorbed){const {m,efficiency}=p,cru=Math.ceil(absorbed/(2*efficiency)),stress=Math.ceil(absorbed/(12*efficiency));m.cru-=cru;m.strain+=stress;return {cru,stress};}
export function protectRegionalResonance(s,attacker,region,output){
 const f=s.covenantFields?.[region],owner=f?.owner,home=covenantField(s,s.actors[owner]?.location);
 if(!output||worldAnnihilated(s,region)||owner===attacker||f?.mode!=='resonant'||!f.shelter||home?.owner!==owner||home.network!==f.network||home.scope!==f.scope||!home.shelter)return {output};
 const p=covenantProtection(s,owner,'spiritual');if(!p?.capacity)return {output};
 const absorbed=Math.min(output,p.capacity),{cru,stress}=spendCovenantProtection(p,absorbed);
 return {output:output-absorbed,report:{region,system:'covenant',scope:f.scope,absorbed,cruSpent:cru,strain:stress}};
}
