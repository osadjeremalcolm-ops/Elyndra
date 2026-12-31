import {responseGrowth} from './inherited-might.mjs';
// Family responses use the bearer's own paid work. A response never selects a
// target, teaches a fact, forgives a pact, advances a proof or refreshes a grant.
// Keep these rules outside persisted laws: returning worlds use the same routes.
const effects={
 calm:'Release strain after success',
 brace:'Contain strain from a failed operation',
 mend:'Reknit damaged lattice on success',
 cushion:'Arrest lattice wear on a failed passage',
 return:'Recapture part of the spent personal reserve on success',
 salvage:'Catch part of a failed release in the personal reserve',
 study:'Practise the currently accessible principle through successful work',
 reflect:'Learn the current principle from failed work',
 metabolic:'Recover metabolic investment above the first unit',
 tissue:'Rebuild additional tissue during personal healing',
 ground:'Draw personal charge from an already paid restorative exercise',
 rite:'Practise the current liturgy by performing a rite',
 contemplate:'Recover sacred charge through liturgical study',
 blessing:'Strengthen an approved benediction or intercession up to its ordinary limit',
 mercy:'Deepen healing of the consenting miracle patient',
 align:'Can align two ready positions in the same group',
 echo:'Can echo-attune across a previously crossed rift',
 harmonize:'Can harmonize resonance one measure at a time',
 replenish:'Can replenish one contact at a living sanctuary',
 renew:'Can renew an expiring used spatial authority',
 discern:'Can discern the local matching sanctum',
 parallel:'Can support a second adaptation through a modified pair of healthy organs',
 silence:'Can maintain a conduit in a silent field',
 remote:'Can sustain a remote network after earning network formation'
};
const rule=(actions,expressed,first,second)=>({actions:actions.split(' '),expressed,first,second});
const paths={
 dimensional:{
  perception:rule('orient navigate','calm','study','reflect'),
  lattice:rule('weave fold open-position open-lattice-batch align-lattice-pair','brace','mend','align'),
  resonance:rule('recover stabilize harmonize-resonance','calm','mend','harmonize'),
  anchoring:rule('attune-anchor traverse echo-attune','cushion','calm','echo'),
  boundary:rule('raise-boundary establish-sanctuary establish-dominion raise-world-boundary replenish-sanctuary','mend','brace','replenish'),
  realmwalking:rule('cross-rift realmwalk cross-world-corridor weave-world-corridor','brace','cushion','study'),
  worldmaking:rule('form-pocket store-pocket retrieve-pocket form-inner-world shape-pocket-aperture genesis-space','calm','study','mend'),
  authority:rule('assert-spatial-authority renew-spatial-authority unify-space','brace','salvage','renew')
 },
 transmutation:{
  perception:rule('perceive cellular','calm','study','reflect'),
  architecture:rule('open-position align-genesis-pair attune refine-constitution','brace','calm','align'),
  regulation:rule('nourish generate-charge regulate convert-vital','calm','study','ground'),
  regeneration:rule('reconstruct-tissue restore-organ renew-tissue replace-organ regrow-organ','tissue','metabolic','calm'),
  adaptation:rule('activate-adaptation activate-metamorphosis metamorphic use-personal-form','brace','metabolic','parallel'),
  heredity:rule('imprint-heredity reconstruct-species grow-renewal-form','calm','reflect','salvage'),
  innovation:rule('modify-organ grow-architecture cultivate-architecture harvest-architecture form-biosphere develop-personal-form','brace','study','metabolic'),
  integration:rule('integrate-systems share-genesis implant-genesis-grafts implant-genesis-reserve','calm','reflect','metabolic'),
  authority:rule('assert-life-dominion restore-habitat unify-primordial unmake-biosphere','salvage','calm','study')
 },
 covenant:{
  perception:rule('perceive-spirit receive-communion open-position','study','brace','align'),
  communication:rule('offer-communion receive-communion receive-echo echo-message','calm','reflect','return'),
  flexibility:rule('attune-spirit accept-attunement seal-renewal','brace','study','salvage'),
  architecture:rule('open-position open-nexus-batch align-nexus-pair seal-pact','calm','study','align'),
  conduit:rule('contribute-resonance channel-harmony','brace','calm','silence'),
  manifestation:rule('project-spirit embody-spirit projection embodiment','calm','salvage','study'),
  coordination:rule('authorize-technique cooperative channel-harmony','brace','study','return'),
  integration:rule('integrate-spirit transform-spirit embodiment','calm','reflect','salvage'),
  network:rule('join-network form-network authorize-network network','brace','calm','remote'),
  environment:rule('resonate manifest-world-covenant manifest-realm-covenant','calm','study','brace'),
  creativity:rule('seal-amendment accept-amendment seal-renewal','study','brace','return'),
  sovereignty:rule('assert-spirit-domain manifest-realm-covenant unmake-resonance','brace','salvage','calm'),
  resilience:rule('regulate restore-nexus resonate','study','ground','silence')
 },
 mysticism:{
  vessel:rule('prepare-rite form-vessel restore-sacred-vessel benediction','rite','blessing','salvage'),
  liturgy:rule('study-liturgy benediction offer-intercession discern-sanctum','contemplate','blessing','discern'),
  mercy:rule('perform-miracle restore-injury offer-intercession restore-sacred-vessel','mercy','blessing','rite'),
  manifestation:rule('manifest incarnate use-manifestation use-legate use-incarnation use-sovereign','rite','salvage','return'),
  sanctuary:rule('sanctify establish-domain link-sanctum use-domain','salvage','rite','return'),
  concord:rule('seal-theophany use-concord use-theophany offer-intercession','blessing','return','rite')
 }
};
export function lineageSignature(system,family){
 const d=paths[system]?.[family];
 return d?.actions?{actions:[...d.actions],innate:'+1 control on matching personal checks',expressed:effects[d.expressed],first:effects[d.first],second:effects[d.second]}:null;
}
const grades=['common','uncommon','rare','exceptional','legendary','heavenly','divine','supreme'];
function* bearers(s,a,system){
 const m=s[system]?.[a],traits=s[system+'Laws']?.[m?.law]?.identity?.traits;
 if(!traits||!paths[system])return;
 for(const c of s.actors[a]?.living?.development?.constitutions??[]){
  const t=traits[c.id],d=s.inheritanceCatalog?.[c.id],route=paths[system][t?.family];
  if(!route||c.nativeLaw!==system+'-v1'||c.origin!=='inherited'||d?.nativeLaw!==c.nativeLaw||d.lineage!==c.lineage)continue;
  const rank=grades.indexOf(d.grade);
  if(rank<0)continue;
  const active=c.expression==='expressed'&&rank>=2;
  const earned=(system==='dimensional'?m.architecture:m.evolutions)?.[c.id];
  const stage=active&&t.stages?(Array.isArray(earned)?earned.length:earned??0):0;
  yield {route,rank,active,stage,supreme:!!t.gift,c};
 }
}
// Extra routes for evolved lesser lineages. Supreme access stays under the
// existing native gift rules, including congenital access before expression.
export function lineageAccess(s,a,system,capability){
 for(const b of bearers(s,a,system))if(!b.supreme&&b.stage>=2&&b.route.second===capability)return true;
 return false;
}
function matches(route,p){
 if(p.kind==='channel-harmony'&&p.p?.mode){
  // Projected, embodied and network techniques retain their specific mode.
  return route.actions.includes(p.p.mode);
 }
 return route.actions.includes(p.kind);
}
const ownWork=(a,p)=>!p.source||p.source===a;
export function guideLineage(s,a,system,p){
 if(!p||p.reason||!p.action?.dc||!ownWork(a,p))return p;
 for(const {route} of bearers(s,a,system))if(matches(route,p)){
  p.modifier+=1;
  break;
 }
 return p;
}
const resources={dimensional:'sru',transmutation:'gcu',covenant:'cru',mysticism:'charge'};
// The caller has already paid, consumed all finite contacts, and applied the
// native result. A settlement is limited to one response of each kind even
// if two inherited families happen to cover the same action.
export function settleLineage(s,a,system,p,success,principles,capacity){
 if(!ownWork(a,p)||!p.action?.dc)return {};
 const m=s[system]?.[a],l=s[system+'Laws']?.[m?.law];
 const powers=new Map(),report={};
 for(const {route,rank,active,stage,c} of bearers(s,a,system)){
  if(!active||!matches(route,p))continue;
  const magnitude=[0,0,1,2,2,3,4,4][rank]+responseGrowth(s,a,system,c);
  for(const effect of [route.expressed,stage>=1&&route.first,stage>=2&&route.second]){
   if(effect)powers.set(effect,Math.max(powers.get(effect)??0,magnitude));
  }
 }
 if(!powers.size)return {};
 const resource=resources[system],paid=p[resource]??0;
 // No discount on transfers, contributed power, breakthrough investment,
 // outside grants or intensive cultivation losses. Preserve at least one
 // unit of the price even when another native economy already applied.
 const reclaim=powers.get(success?'return':'salvage');
 if(reclaim&&paid>1&&!p.proof&&!p.share&&!p.contribute&&!p.intensiveCultivation&&!p.sacredProof){
  const n=Math.min(reclaim,Math.floor(paid/3),capacity()-m[resource]);
  if(n>0){m[resource]+=n;report.reclaimed=n;}
 }
 if(powers.has('ground')&&success&&p.kind==='regulate'&&p.relief>0){
  const n=Math.min(powers.get('ground'),p.relief,capacity()-m[resource]);
  if(n>0){m[resource]+=n;report[resource]=n;}
 }
 if(success&&powers.has('contemplate')&&p.kind==='study-liturgy'&&p.gain>0&&m.proofs.length>=2){
  const n=Math.min(capacity()-m.charge,powers.get('contemplate'),p.gain);
  if(n>0){m.charge+=n;report.charge=n;}
 }
 const calm=powers.get(success?'calm':'brace');
 if(calm&&m.strain>0){
  const n=Math.min(calm,m.strain,success?m.strain:p.strain??0);
  if(n>0){m.strain-=n;report.strainRelieved=n;}
 }
 const repair=powers.get(success?'mend':'cushion');
 if(repair&&m.integrity>0){
  const n=Math.min(repair,l.integrity-m.integrity,success?repair:p.wear??0);
  if(n>0){m.integrity+=n;report.integrityRestored=n;}
 }
 if(success&&powers.has('metabolic')&&p.metabolic>1){
  const n=Math.min(powers.get('metabolic'),p.metabolic-1);
  m.metabolic+=n;report.metabolicRecovered=n;
 }
 if(success&&powers.has('tissue')&&p.heal>0){
  const h=s.actors[a].living.health,n=Math.min(h.maxHp-h.hp,powers.get('tissue'),p.heal);
  if(n>0){h.hp+=n;report.tissueRestored=n;}
 }
 // The exercise itself provides practical study only in the currently open
 // subject. Earlier subjects already had to be finished to obtain this rank.
 const insight=powers.get(success?(system==='mysticism'?'rite':'study'):'reflect');
 if(insight&&p.action.seconds>0){
  const count=m.proofs.length,subject=system==='mysticism'?count:principles[count-1];
  const required=system==='mysticism'?l.liturgyRequirements?.[subject]:subject&&l.studyRequirements?.[subject];
  if(required){
   const ledger=system==='mysticism'?(m.liturgy??=[]):m.study;
   const n=Math.min(required-(ledger[subject]??0),insight*Math.min(60,p.action.seconds));
   if(n>0){ledger[subject]=(ledger[subject]??0)+n;report.practice={subject,gain:n};}
  }
 }
 return Object.keys(report).length?{lineageResponse:report}:{};
}
// A blessing or miracle is modified only after its own permission, resource,
// injury and patient checks. The native owner still applies the result once.
export function guideSacredLineage(s,a,p){
 guideLineage(s,a,'mysticism',p);
 if(!p?.action?.dc||!ownWork(a,p)||(!p.heal&&!p.blessingModifier))return p;
 let healing=0,blessing=false;
 for(const {route,active,stage,rank,c} of bearers(s,a,'mysticism')){
  if(!active||!route.actions.includes(p.kind))continue;
  if(route.expressed==='mercy')healing=Math.max(healing,rank-1+responseGrowth(s,a,'mysticism',c));
  if(route.expressed==='blessing'||stage&&route.first==='blessing')blessing=true;
 }
 if(healing&&p.heal&&p.patient){
  const h=s.actors[p.patient].living.health;
  p.heal=Math.min(h.maxHp-h.hp,p.heal+healing);
 }
 if(blessing&&p.blessingModifier)p.blessingModifier=Math.min(6,p.blessingModifier+1);
 return p;
}
