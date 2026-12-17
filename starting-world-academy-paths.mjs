// Individual ambitions: commoner combat-cultivation candidates, civil
// artificers and specialists share the same institution without one rank ladder.
export const academyPaths={
 valedorn:{arcane:[0,'B','magical-control'],runic:[3,'B','array-architecture'],summary:'Knightly training, public service, diplomacy and estate engineering; students seek court appointments, military sponsorship or independent careers.'},
 asteria:{arcane:[2,'S','comprehension'],runic:[3,'A','material-resonance'],summary:'Spell cultivation, research, duelling and Runic engineering; tower patrons compete for talented students.'},
 dravaryn:{arcane:[0,'A','magical-control'],runic:[2,'A','inscription-control'],summary:'Military cultivation, field tactics, combat and expedition logistics; military orders seek promising recruits.'},
 lythria:{arcane:[3,'SS','circulation'],runic:[1,'A','energy-circulation'],summary:'Navigation, cultivation, mercantile law, protective formations and contract networks; merchant houses fund ambitious students.'},
 elaris:{arcane:[2,'A','affinity'],runic:[1,'B','glyph-comprehension'],summary:'Essence studies, healing, spirit stewardship, cultivation and wilderness survival; grove councils and guilds seek skilled specialists.'}
};
export function academyNativeFoundation(){
 return {arcaneSpells:{'academy-flame-lance':{law:'foundation-arcane',name:'Flame Lance',components:['flame','lance'],seconds:3},'academy-luminous-lance':{law:'foundation-arcane',name:'Luminous Lance',components:['light','lance'],seconds:3}}};
}
export function addAcademyPaths(b,id,academy,students,progressionDifficulty='standard'){
 const path=academyPaths[id],affiliation={id:academy,roles:['member','leader','assistant'],standing:1};
 const steep=progressionDifficulty==='high';
 // Ordinary instruction performs real full study sessions. The academy's
 // native learning multiplier is not cancelled by legacy five-minute
 // one-effort drills. Other lessons, proofs and legacy laws stay unchanged.
 const arc=(kind,extra={})=>{const study=steep&&['study-principle','practice-spell'].includes(kind);return {location:academy,progress:0,arcane:{law:'foundation-arcane',kind,seconds:study?120:300,dc:8,...extra,...(study?{effort:6}:{})},affiliation};};
 const run=(kind,extra={})=>{const study=steep&&['study-glyph','practice-pattern'].includes(kind);return {location:academy,progress:0,runic:{law:'foundation-runic',kind,seconds:study?120:300,dc:8,...extra,...(study?{effort:4}:{})},affiliation};};
 const [ai,ap,af]=path.arcane,[ri,rp,rf]=path.runic,aa=students[ai],ra=students[ri];
 b.arcaneEnroll={[aa]:{law:'foundation-arcane',talent:{group:'arcane',disciplines:['arcane'],profile:ap},focus:af}};
 b.runicEnroll={[ra]:{law:'foundation-runic',talent:rp,focus:rf}};
 const goal=(a,k,system,priority,repeat=false)=>b.actors[a].agency.goals.push({id:'native-'+k,intent:'cultivate-'+system,targetId:id+'-'+k,motive:'growth',priority,repeat,done:false,...(repeat?{cooldown:3600}:{})});
 const essence=['valedorn','dravaryn','asteria'].includes(id)?'flame':'light',spell=essence==='flame'?'academy-flame-lance':'academy-luminous-lance';
 Object.assign(b.targets,{[id+'-arcane-ignite']:arc('ignite'),[id+'-arcane-essence']:arc('study-principle',{subject:essence,effort:1}),[id+'-arcane-form']:arc('study-principle',{subject:'lance',effort:1}),[id+'-arcane-weave']:arc('weave-spell',{subject:spell}),[id+'-arcane-practice']:arc('practice-spell',{subject:spell,effort:1}),[id+'-arcane-prove']:arc('prove-spell',{subject:spell}),[id+'-arcane-circulate']:arc('circulate',{effort:3}),[id+'-runic-study']:run('study-glyph',{subject:'structure-bind'}),[id+'-runic-light']:run('study-glyph',{subject:'light-illuminate'})});
 const otherEssence=essence==='flame'?'light':'flame',otherSpell=essence==='flame'?'academy-luminous-lance':'academy-flame-lance';
 b.targets[id+'-honours-arcane']={...arc('study-principle',{subject:essence,effort:progressionDifficulty==='high'?6:3}),affiliation:{...affiliation,minimumStanding:5}};
 b.targets[id+'-honours-runic']={...run('study-glyph',{subject:'structure-bind',...(progressionDifficulty==='high'?{effort:4}:{})}),affiliation:{...affiliation,minimumStanding:5}};
 Object.assign(b.targets,{[id+'-arcane-alternate-essence']:arc('study-principle',{subject:otherEssence,effort:1}),[id+'-arcane-alternate-weave']:arc('weave-spell',{subject:otherSpell}),[id+'-arcane-alternate-practice']:arc('practice-spell',{subject:otherSpell,effort:1}),[id+'-arcane-alternate-prove']:arc('prove-spell',{subject:otherSpell})});
 for(const [k,p,repeat] of [['arcane-ignite',99,false],['arcane-essence',91,true],['arcane-form',89,true],['arcane-weave',86,false],['arcane-practice',84,true],['arcane-prove',82,false],['arcane-circulate',75,true]])goal(aa,k,'arcane',p,repeat);
 goal(ra,'runic-study','runic',92,true);goal(ra,'runic-light','runic',85,true);
 // Native training and the research examination remain independent optional
 // goals. No new automatic power, offensive licence or duel consent.
}

// The existing regional academy specialties have actual native practice
// targets in addition to Arcane and Runic grammar. These are personal
// study only: no spirit, anchor attunement, artifact, organ, technique,
// sacred permission, or advancement proof is supplied by tuition.
export function nativeAcademyCurricula(s,region){
 const id=region.id,location=id+'-academy',sponsor='house-'+region.houses[0][0],targets={};
 const affiliation={id:location,roles:['member','leader','assistant'],standing:1};
 const add=(key,subject,fields,higher=false)=>{
  const p={law:'foundation-'+key,seconds:120,dc:8,...fields},prefix=id+'-curriculum-'+key+'-'+subject;
  const target={location,progress:0,[key]:p,affiliation};
  if(!higher)targets[prefix]=target;
  targets[prefix+'-honours']={...target,affiliation:{...affiliation,minimumStanding:5}};
  targets[prefix+'-funded']={...target,sponsorshipAccess:{academy:location,sponsor}};
 };
 if(['valedorn','dravaryn'].includes(id)){
  const l=s.martialLaws['foundation-martial'];
  for(const subject of Object.keys(l.benchmarks))add('martial',subject,{kind:'condition',subject,effort:12,cost:0,vitalCost:0});
  for(const subject of Object.keys(l.depth.refinement).slice(0,12))add('martial',subject,{kind:'refine-pathway',subject,effort:12,cost:0,vitalCost:3});
 }
 if(['valedorn','elaris'].includes(id)){
  for(const subject of ['perception','resonance','refinement'])add('soul',subject,{kind:'study-'+subject,effort:4,su:1,cost:0});
 }
 for(const [key,regions] of [['dimensional',['asteria','lythria']],['transmutation',['elaris']],['covenant',['elaris']]]){
  if(!regions.includes(id))continue;
  const l=s[key+'Laws']['foundation-'+key];
  // Foundational courses are available to members; deeper theory requires
  // earned honours or an existing accepted grant. Apex law is not a school
  // syllabus and remains in its own native preparation opportunities.
  for(const [i,subject] of Object.keys(l.studyRequirements).slice(0,8).entries())add(key,subject,{kind:'study',subject,effort:4},i>=4);
 }
 return {targets};
}
