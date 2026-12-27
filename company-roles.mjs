// New and legacy specialists have the same private decision context.
// A more specific GM assignment can supersede the original ambition.
const pursuitsInCompany=new Map([
 ['menagerie',['Hunter of exceptional quarry','observe']],
 ['false-saint',['Voice behind the shrine screen','screen']],
 ['escape',['Finder of unguarded exits','evade']],
 ['school',['Coach for struggling pupils','protect']],
 ['awakening',['Tester of the limit of attention','breach']],
 ['cheap-seats',['Gallery lookout','observe']],
 ['match',['Footwork challenger','evade']],
 ['ransom',['Broker of rescue debts','contain']],
 ['first-home',['Roadside relief organiser','supply']],
 ['ghosts',['Reader of old duels','harry']],
 ['wedding',['Caller between rival households','direct']],
 ['names',['Talent scout','observe']],
 ['retirement',['Keeper of fuel and stores','supply']],
 ['burial',['Rear guard songkeeper','protect']],
 ['hunt',['Caller on the outer flank','harry']],
 ['crown',['Claimant to the island command','direct']],
 ['refuge',['Guide to a safe house','rescue']],
 ['inheritance',['Seeker of the last copy','contain']],
 ['beast-song',['Caller to the wild chorus','direct']],
 ['poison',['Breaker of partnerships','screen']]
]);
export function pursuitRole(a,id){
 const source='fact-'+id+'-outlook';
 if(!a.knowledge?.includes(source))return;
 for(const g of a.agency?.goals??[]){
  if(g.requiresKnowledge!==source||!g.id.startsWith('pursue-'))continue;
  const match=pursuitsInCompany.get(g.id.slice(7));
  if(match&&g.targetId===id+'-'+g.id.slice(7))return {role:match[0],approach:match[1],source};
 }
}
