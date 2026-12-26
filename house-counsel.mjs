// Reuse the bilateral sponsorship ledger. Only its participants can vouch
// for a completed award. The academy owns the milestone and any assessment,
// regardless of discipline. No aptitude, divine power or private marks travel.
function* awards(s,id,org,issuerOnly=false){
 if(s.diplomacy?.version!==1||!org||!s.actors[id])return;
 for(const [k,x] of Object.entries(s.academySponsorships??{})){
  if(x.sponsor!==org||id!==x.issuer&&(issuerOnly||id!==x.student)||!x.receipts.claim)continue;
  const {issue,accept,claim}=x.receipts;
  const i=s.history[issue]?.result,a=s.history[accept]?.result,r=s.history[claim]?.result;
  if(![i,a,r].every(h=>h?.status==='committed'&&h.success&&h.sponsorship?.id===k&&
    h.sponsorship.sponsor===org&&h.sponsorship.student===x.student))continue;
  const p=r.sponsorship;
  if(i.sponsorship.kind==='issue'&&i.sponsorship.actor===x.issuer&&a.sponsorship.kind==='accept'&&
     a.sponsorship.actor===x.student&&p.kind==='claim'&&p.actor===x.student&&p.amount===x.award&&
     p.standing>=a.sponsorship.baseline+x.milestoneGain&&i.revision<a.revision&&a.revision<r.revision&&
     r.revision<=s.revision)yield r.revision;
 }
}
export function unusedDistinction(s,id,org){
 for(const revision of awards(s,id,org,true)){
  // Filing spends the proof across every holding, even if the petition
  // expires or is declined. Neither the title nor the student's name is sent.
  if(!Object.values(s.history).some(({result:r})=>r?.success&&r.status==='committed'&&
    r.finance?.kind==='petition-estate'&&r.finance.distinction===revision))return revision;
 }
}
export function verifiedFiling(s,l,p){
 if(![...awards(s,p.by,l.house,true)].includes(p.distinction))return false;
 const filings=Object.values(s.history).map(h=>h.result).filter(r=>r.success&&r.status==='committed'&&
   r.finance?.kind==='petition-estate'&&r.finance.distinction===p.distinction);
 const f=filings[0]?.finance;
 return filings.length===1&&f.province===l.province&&f.term===p.term&&f.grounds==='distinction'&&
   filings[0].revision>p.distinction;
}
export function houseCounsel(s,id,org){
 const a=s.actors[id];
 if(s.diplomacy?.version!==1||!org||!a)return {recognition:false,champion:false,patron:false,standing:0};
 const known=f=>s.world.facts[f]?.kind==='fact'&&a.knowledge.includes(f);
 const recognition=Object.entries(s.politics?.recognitions??{}).some(([key,x])=>
  x.applicant===org&&x.status==='granted'&&(known(x.fact)||
   Object.values(s.politics?.prestigeEditions??{}).some(e=>e.issuer===x.issuer&&known(e.fact)&&
    e.entries.some(row=>row.institution===org&&row.awards.some(award=>award.recognition===key)))));
 const champion=!awards(s,id,org).next().done;
 const patron=Object.entries(s.patronages??{}).some(([god,p])=>p.organisation===org&&p.status==='recognised'&&
  known(p.fact)&&s.actors[god]?.living?.health.hp>0&&!s.lifecycles?.[god]?.death);
 return {recognition,champion,patron,standing:4*(recognition+champion+patron)};
}

// These are the represented body's interests at a hearing, never extra votes.
// A commissioned clerk speaks for the office, not every guild they belong to.
const interests={__proto__:null,
 'merchant-house':['passage','duty'],'military-order':['passage','works'],
 'craft-association':['works','duty'],'research-society':['records','grant'],
 'stewardship-order':['works','relief'],'relief-order':['relief','grant'],
 guild:['works','duty'],academy:['records','grant'],temple:['relief','grant']
};
const specialties={__proto__:null,
 'guild-scholars':['records','grant'],'guild-mages':['records','grant'],
 'guild-adventurers':['passage','works'],'guild-warriors':['passage','works'],
 'guild-alchemists':['works','relief'],'guild-healers':['relief','grant'],
 'guild-merchants':['passage','duty']
};
export function courtInterest(s,id,org,subject){
 if(s.diplomacy?.version!==1||!org)return 0;
 const agenda=specialties[org]??interests[s.world.entities[org]?.kind]??[];
 const {recognition,champion,patron}=houseCounsel(s,id,org);
 return (agenda.includes(subject)?8:0)+(recognition&&subject==='records'?4:0)+
   (champion&&subject==='grant'?4:0)+(patron&&subject==='relief'?4:0);
}
