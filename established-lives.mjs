// Prepare ordinary GM registration inputs. A particular history supplies
// the training opportunity. Neither wealth nor holding an office supplies it.
import {vocationalHistory} from './vocational-history.mjs';
import {nativeAttainments} from './ancestry-evidence.mjs';
import {eraTalent,eraAt,historicalPracticeHours,specialistStudy,specialistBiography} from './historical-eras.mjs';
import {populationStream} from './population.mjs';
import {absentBody} from './personal-manifestations.mjs';
import {restrictedTitle} from './families.mjs';
import {allowsPersonalPath,YEAR} from './species.mjs';
import {otherworldOrigin} from './otherworld-origins.mjs';

function biography(s,id,a){
 const facts=[...(s.backgrounds?.[id]?.events??[]).map(x=>x.fact),'fact-'+id+'-biography',...a.knowledge];
 return facts.find(k=>{
  const f=s.world.facts[k],e=s.world.entities[f?.entityId];
  return f?.kind==='fact'&&f.discovery==='narrative'&&a.knowledge.includes(k)&&e?.kind==='person'&&e.links.some(l=>l.kind==='actor'&&l.id===id);
 });
}
const entry=(b,k,id,v)=>(b[k]??={})[id]=v;
const narrative=(entityId,text)=>({entityId,text,kind:'fact',discovery:'narrative'});
const focusByPath={martial:'physical-architecture',arcane:'comprehension',soul:'spiritual-perception',runic:'glyph-comprehension',dimensional:'perception',transmutation:'regulation'};

function education(s,id,b,plan,training,seed,era){
 const a=s.actors[id],{path,years,focus=focusByPath[path],expression}=training;
 const origin=otherworldOrigin(s,id);
 if(restrictedTitle(s,id)||!allowsPersonalPath(a.living,path,s)||origin&&!origin.paths.includes(path)||
   nativeAttainments(s,id).length||!Object.hasOwn(focusByPath,path)||!(years>0&&years<=s.lifecycles[id].ageSeconds/YEAR))
  throw Error('incompatible training history for '+id);
 const local=era?eraAt(s,seed,era,a.location):undefined;
 const aptitude=a.living.development?.potential.find(g=>g.disciplines.includes(path))?.profile;
 const profile=aptitude??eraTalent(populationStream(seed,id),local);
 const hours=historicalPracticeHours(years,local,a.agency.personality.diligence);
 // Use only already known sites. An earlier career cannot discover an
 // unvisited anchor, or grant the owner's access to a private manual.
 const study=specialistStudy(s,path,profile,hours,focus);
 if(!study||study.native.order===0||study.native.circle===0)return;
 const v=study.native;
 if(path==='martial')v.learnedTechniques=(v.learnedTechniques??[]).filter(k=>!s.martialTechniques[k].personal&&!s.martialTechniques[k].knowledge);
 if(path==='arcane')v.learnedSpells=v.learnedSpells.filter(k=>!s.arcaneSpells[k].manual&&!s.arcaneSpells[k].personal);
 if(path==='runic')v.learnedPatterns=v.learnedPatterns.filter(k=>!s.runicPatterns[k].manual&&!s.runicPatterns[k].personal);
 const talent=path==='runic'?profile:{group:path,disciplines:[path],profile};
 entry(b,path+'Enroll',id,{law:'foundation-'+path,...(!aptitude?{talent}:{}),focus});
 const scratch={actors:{[id]:structuredClone(a)},targets:{},facts:b.facts};
 const prior=specialistBiography(s,scratch,id,plan.fact,path,study,profile,focus);
 Object.assign(plan,prior);
 if(Object.keys(scratch.targets).length)Object.assign(b.targets??={},scratch.targets);
 // Only new path-specific reserves can have a starting balance.
 // Leave the common mana pool, holdings and earned progress unchanged.
 if(path==='martial'&&v.realm>=6)delete v.vital;
 if(path==='soul')delete v.su;
 if(path==='dimensional')delete v.sru;
 if(path==='transmutation'){delete v.gcu;delete v.metabolic;}
 if(expression){
  const art=plan.manifestations?.[0]??plan.personalArts?.[0];
  if(art){
   art.design.name=expression[0];
   if(art.projection)Object.assign(art.projection,{name:expression[0],appearance:expression[1]});
   else if(art.design.bodyForm)art.design.bodyForm.appearance=expression[1];
   else if(art.design.appearance)art.design.appearance=expression[1];
  }
 }
}
function earlierCareer(actor,career){
 const plans={};
 for(const [job,v] of Object.entries(career)){
  const old=actor.career?.[job];
  if(!old){plans[job]=v;continue;}
  const mastery=Object.fromEntries(Object.entries(v.mastery).filter(([k])=>!Object.hasOwn(old.mastery??{},k)));
  if(!Object.keys(mastery).length)continue;
  plans[job]={mastery,skills:Object.keys(mastery).filter(k=>!old.skills.includes(k))};
 }
 return plans;
}
export function establishedLives(s,{seed,era,individuals={},ids=Object.keys(s.actors),templates=new Set()}){
 const batches=[],known=new Set();
 for(const h of Object.values(s.history))for(const k of Object.keys(h.result.world?.priorExpertise??{}))known.add(k);
 let b={},count=0;
 for(const id of new Set(ids)){
  const a=s.actors[id],life=s.lifecycles?.[id];
  if(!a?.agency||a.controller!=='world'||!a.living?.health.hp||life?.death||a.possession||absentBody(a)||a.combatCoordinates||a.combatHold?.until>s.time||
     s.reincarnations?.[id]||known.has(id)||s.checkProfiles?.[id]&&!individuals[id]?.fillAttributes)continue;
  if(s.checkProfiles?.[id]&&(!individuals[id]?.text||Object.keys(s.checkProfiles[id].attributes??{}).length===9||!life||!biography(s,id,a)))continue;
  if(count++%18===0){b={};batches.push(b);}
  const authored=individuals[id]??{},proposal=vocationalHistory(s,id);
  const profile=structuredClone(authored.profile??proposal.profile);
  if(authored.specialties)profile.specialties=authored.specialties;
  if(!s.checkProfiles?.[id])entry(b,'checkProfiles',id,profile);
  const source=biography(s,id,a);
  if(!source||!life)continue;
  const career=earlierCareer(a,{...proposal.career,...authored.career});
  const worker=templates.has(id)&&a.attribute===26&&a.proficiency===3&&!!a.career;
  if(!authored.text&&!worker&&!Object.keys(career).length)continue;
  const fact=authored.text?'fact-earlier-'+id:source;
  if(authored.text)entry(b,'facts',fact,narrative(s.world.facts[source].entityId,authored.text));
  const plan=entry(b,'priorExpertise',id,{fact});
  if(s.checkProfiles?.[id])plan.fillAttributes=Object.fromEntries(Object.entries(profile.attributes)
    .filter(([k])=>!Object.hasOwn(s.checkProfiles[id].attributes??{},k)));
  if(Object.keys(career).length)plan.career=career;
  if(worker){
   const stats=Object.values(profile.attributes).sort((x,y)=>y-x);
   const scores=Object.values(a.career).flatMap(c=>Object.values(c.mastery??{})).concat(Object.values(career).flatMap(c=>Object.values(c.mastery)));
   plan.foundation={attribute:authored.attribute??Math.min(30,Math.round((stats[0]+stats[1])/2)+2),
    proficiency:authored.proficiency??Math.min(6,1+Math.floor(Math.max(0,...scores)/18))};
  }else if(a.proficiency===0&&authored.proficiency)plan.foundation={attribute:a.attribute,proficiency:authored.proficiency};
  if(authored.training)education(s,id,b,plan,authored.training,seed,era);
 }
 // Profiles needing no new history go through ordinary additive registration.
 const independent={};
 for(const b of batches)if(b.priorExpertise)for(const [id,p] of Object.entries(b.checkProfiles??{})){
  if(!b.priorExpertise[id]){independent[id]=p;delete b.checkProfiles[id];}
 }
 const profiles=Object.entries(independent);
 for(let i=0;i<profiles.length;i+=80)batches.push({checkProfiles:Object.fromEntries(profiles.slice(i,i+80))});
 return batches;
}
