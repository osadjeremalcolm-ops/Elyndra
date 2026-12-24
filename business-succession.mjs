// Called only by the estate owner after testament, knowledge, death and
// beneficiary checks. An unsettled estate retains its claims in place.
export function prepareBusinessSuccession(s,owner,beneficiary){
 const e=s.economy?.circulation?.enterprises;
 if(e?.governance?.version!==1)return;
 const transfers=[],cancel=[];
 for(const [vendor,f] of Object.entries(e.firms)){
  if(f.offer?.seller===owner||f.offer?.buyer===owner)cancel.push(vendor);
  const share=f.holders[owner],credit=f.note?.lender===owner;
  if(!share&&!credit)continue;
  if(!Object.hasOwn(s.economy.balances,beneficiary))return {reason:'estate-capacity'};
  if(share){
   const held=f.holders[beneficiary],due=BigInt(share.due)+BigInt(held?.due??0);
   if(due>=10n**38n||share.units+(held?.units??0)>10)return {reason:'estate-capacity'};
  }
  transfers.push(vendor);
 }
 if(transfers.length||cancel.length)return {transfers,cancel};
}

export function inheritBusinesses(s,owner,beneficiary,plan){
 if(!plan)return;
 const firms=s.economy.circulation.enterprises.firms,received=[];
 // An unaccepted sale cannot bind either person's heir.
 for(const k of plan.cancel)delete firms[k].offer;
 for(const k of plan.transfers){
  const f=firms[k],share=f.holders[owner],entry={name:s.world.entities[k].name};
  if(share){
   const held=f.holders[beneficiary]??={units:0,due:'0'};
   held.units+=share.units;
   // Keep fractional copper payable in its original twentieths.
   held.due=String(BigInt(held.due)+BigInt(share.due));
   entry.ownership=share.units*10;
   entry.earned=String(BigInt(share.due)/20n);
   // A new controlling owner decides independently whether to raise
   // working capital. An existing debt remains the firm's obligation.
   if(share.units===10)delete f.request;
   delete f.holders[owner];
  }
  if(f.note?.lender===owner){
   f.note.lender=beneficiary;
   entry.outstanding=f.note.outstanding;entry.due=f.note.due;
  }
  received.push(entry);
 }
 return received.length?received:undefined;
}
