// A private history explains which older holdings were missing. Actual coin
// is recognised once in the existing account. No separate spendable vault.
import {addStreams,validateStreams,streamView} from './income-streams.mjs';
import {continentalCapital} from './continental-capital.mjs';
import {householdBudget} from './household-economy.mjs';
import {financialView} from './economic-mobility.mjs';
import {socialObligations} from './dialogue.mjs';
import {moneyText} from './currency.mjs';
const own=(o,k)=>!!o&&Object.hasOwn(o,k);
const map=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
const only=(o,keys)=>map(o)&&Object.keys(o).every(k=>keys.includes(k));
const uint=n=>Number.isSafeInteger(n)&&n>=0;
const text=v=>typeof v==='string'&&v.trim().length>0&&v.length<=500;
const firms=s=>s.economy?.circulation?.enterprises?.firms??{};
const fields=['basis','capital','assets','income','obligations','access','influence','resources'];
const bands=[
 ['Destitute',0],['Impoverished',1],['Subsistence',4],['Working',10],['Comfortable',100],
 ['Prosperous',1000],['Affluent',10000],['Wealthy',100000],['Extremely wealthy',1000000],
 ['Magnate',10000000],['Sovereign-scale',100000000],['Transcendent',1000000000]
];
const bandOf=n=>bands.findLast(([,lower])=>n>=lower)?.[0]??bands[0][0];
export const meansGuide='Consider every level from destitution to platinum fortunes. Check wealth for private resources, ownership, income, debts and access. Give new people and institutions credible means. A title, appraisal or rumour grants no spending authority.';
function validProfile(s,id,x){
 if(!own(s.economy.balances,id)||!only(x,[...fields,'since'])||!text(x.basis)||!uint(x.since)||x.since>s.time||
  own(x,'capital')&&!uint(x.capital)||fields.slice(2).some(k=>own(x,k)&&!text(x[k])))throw Error('invalid economic history');
}
export function validateFortunes(s){
 const x=s.economy?.fortunes;
 if(!own(s.economy,'fortunes'))return;
 if(s.economy.currencyUnit!=='copper'||!only(x,['version','profiles','streams'])||x.version!==1||!map(x.profiles))
  throw Error('invalid economic histories');
 for(const [id,p] of Object.entries(x.profiles))validProfile(s,id,p);
 validateStreams(s);
}
function recognise(s,id,row){
 const e=s.economy,h=e.fortunes;
 if(own(h.profiles,id)||!only(row,fields))throw Error('history already established or invalid');
 const x={...row,since:s.time},amount=x.capital??0;
 validProfile(s,id,x);
 const p=s.actors[id],firm=firms(s)[id],r=e.circulation?.enterprises?.mobility?.people[id];
 if(amount){
  if(p?(p.controller!=='world'||!p.living?.health?.hp||s.lifecycles?.[id]?.death||p.wildlife):
   (!own(s.organisations,id)&&!firm)||firm&&(firm.case||firm.offer||firm.request||firm.note||firm.terms?.founder||
     Object.keys(firm.holders).length||own(e.circulation.enterprises.mobility?.ventures,id)))
   throw Error('history requires an independent established account');
  if(!uint(e.balances[id]+amount)||r&&!uint(r.opening+amount))throw Error('capital overflow');
  e.balances[id]+=amount;
  if(r){
   // Retain all genuine gains, losses and hardship history. These holdings
   // predate enrolment. There is no paycheck, gift or windfall on adoption.
   r.opening+=amount;
   r.peak=String(BigInt(r.peak)+BigInt(amount));
   if(e.balances[id]>=householdBudget(s,id).reserve-r.saved)delete r.lowSince;
  }
 }
 h.profiles[id]=x;
}
export function registerFortunes(s,x){
 if(!only(x,['version','continental','profiles','streams'])||s.economy?.currencyUnit!=='copper'||
  own(x,'version')&&(x.version!==1||own(s.economy,'fortunes'))||
  own(x,'continental')&&(x.version!==1||x.continental!==true)||
  ['profiles','streams'].some(k=>own(x,k)&&!map(x[k])))throw Error('invalid economic enrolment');
 if(x.version===1)s.economy.fortunes={version:1,profiles:{},streams:{}};
 if(!s.economy.fortunes)throw Error('inactive economic histories');
 const {profiles={},streams={}}=x.continental?continentalCapital(s):{};
 for(const [kind,rows] of [['profiles',profiles],['streams',streams]]){
  if(Object.keys(x[kind]??{}).length>100)throw Error('too many economic records');
  for(const [key,row] of Object.entries(x[kind]??{})){
   if(own(rows,key)||['__proto__','constructor','prototype'].includes(key))throw Error('duplicate economic entry');
   rows[key]=row;
  }
 }
 if(!x.version&&!Object.keys(profiles).length&&!Object.keys(streams).length)throw Error('empty economic history');
 for(const [id,row] of Object.entries(profiles))recognise(s,id,row);
 if(Object.keys(streams).length)addStreams(s,streams);
 return {version:1,profiles:Object.keys(profiles),streams:Object.keys(streams)};
}

// Bands compare broad scales of liquid resources after recorded debt. They
// never decide rank, access, local prices, solvency or total estate value.
function portrait(s,id){
 const e=s.economy,actor=s.actors[id],org=s.organisations?.[id],firm=firms(s)[id];
 if(!own(e?.balances,id)){
  if(!own(s.actors,id)&&!own(s.organisations,id))throw Error('unknown account');
  return {id,unrecorded:true};
 }
 const cash=e.balances[id],personal=actor&&financialView(s,id),saved=personal?.saved??0;
 const obligations=streamView(s,id),arrears=obligations.reduce((n,x)=>n+(x.from===id?BigInt(x.arrears):0n),0n);
 const loans=actor?socialObligations(s,id):[];
 const debt=loans.reduce((n,x)=>x.borrower===id?n+BigInt(x.amount):n,arrears)+BigInt(firm?.note?.outstanding??0);
 const net=BigInt(cash)+BigInt(saved)-debt;
 const equity=actor?Object.entries(firms(s)).flatMap(([business,f])=>own(f.holders,id)?[{business,units:f.holders[id].units}]:[]):[];
 const affiliations=actor?Object.entries(s.organisations??{}).flatMap(([body,o])=>own(o.members,id)?[{body,role:o.members[id].role}]:[]):[];
 const stock=Object.entries(s.goods?.stocks?.[id]??{}).filter(([,n])=>n>0);
 const history=e.fortunes?.profiles[id];
 const premises=Object.entries(s.architecture??{}).flatMap(([site,p])=>p.owner!==id?[]:
  [{site,name:p.name,location:p.location,...(p.price?{price:p.price,unpaid:!Object.values(p.rooms).some(k=>s.targets[k].progress)}:{})}]);
 return {id,kind:actor?'person':org?'organisation':firm?'business':'account',cash,denominations:moneyText(cash,e.currencyUnit),
  saved,debt:String(debt),liquidAfterDebt:String(net),liquidBand:bandOf(net),
  ...(history?{history}:{}),...(actor?{household:householdBudget(s,id),personal,loans,equity,affiliations}:{}),
  ...(firm?{owners:firm.holders,credit:firm.note,operations:e.circulation.books[id]}:{}),
  ...(org?{military:e.militaryFunds?.[id]??0,reserve:org.livelihood?.coinReserve??0}:{}),
  premises,stockKinds:stock.length,stock:stock.slice(0,12),obligations};
}
export function wealthContext(s,x){
 if(!only(x,['ids','newKind'])||own(x,'newKind')&&!['person','organisation','business'].includes(x.newKind)||
   own(x,'ids')&&(!Array.isArray(x.ids)||x.ids.length>20||x.ids.some(id=>typeof id!=='string')))
  throw Error('invalid economic selection');
 const ids=[...new Set(x.ids??[])];
 return {guide:meansGuide,active:!!s.economy?.fortunes,
  ...(x.newKind?{newKind:x.newKind}:{}),
  scale:bands.map(([name,copper])=>({name,copper})),
  ...(x.newKind?{consider:{
   person:'Check earlier work, age, family help, dependants, private property, loans, profession and local costs. Trace any platinum fortune to personal proceeds.',
   business:'Determine ownership and funding. Distinguish a new stall from a mature exchange. Check shelves, leases, wages, credit and free working capital.',
   organisation:'Distinguish the officers from the treasury. Trace endowments, estate dues, protected funds, debts and collective authority.'
  }[x.newKind]}:{}),
  guidance:'Use local costs, dependent needs, physical holdings, credentials, counterparties and commitments. Check who controls what. Identify who would buy and at what delay. Keep scarce resources, sites, shares, military allocations and future payments apart from cash. Use economicHistory only for a genuine omission.',
  accounts:ids.map(id=>portrait(s,id))};
}

// Compact cue only. A lack of cash alone is insufficient to call a child,
// dependent or supported member destitute. Keep these comparisons private.
export function economicLeads(s,ids){
 if(!s.economy?.fortunes)return;
 const accounts=[];
 const balances=s.economy.balances,people=s.economy.circulation?.enterprises?.mobility?.people;
 for(const id of new Set(ids)){
  if(!own(balances,id))continue;
  const cash=BigInt(balances[id])+BigInt(people?.[id]?.saved??0);
  accounts.push({id,cashBand:bandOf(cash),history:own(s.economy.fortunes.profiles,id)});
  if(accounts.length>=8)break;
 }
 return accounts;
}
