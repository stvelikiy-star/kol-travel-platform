// Pure validators for DB-backed finance reports. Missing or malformed is
// unavailable, not zero. Only a valid empty result represents no activity.
function object(value:unknown):value is Record<string,unknown>{
 return value!==null&&typeof value==="object"&&!Array.isArray(value);
}
function count(value:unknown):value is number{
 return typeof value==="number"&&Number.isSafeInteger(value)&&value>=0;
}
function amount(value:unknown):value is number{
 return typeof value==="number"&&Number.isFinite(value)&&value>=0&&
 Number.isSafeInteger(Math.round(value*100))&&Math.abs(value*100-Math.round(value*100))<0.001;
}
const currency=(v:unknown):v is string=>typeof v==="string"&&/^[A-Z]{3}$/.test(v);
const moneyFields=["verified_provider_gross","recognized_platform_fee","posted_partner_payable_before_payouts","posted_partner_receivable_before_collections"] as const;
export function validPostedJournalRows(report:Record<string,unknown>):boolean{
 if(report.date_basis!=="recognized_at"||report.timezone!=="Asia/Bishkek"||
    report.actual_paid_payout!==null||typeof report.warning!=="string"||
    !count(report.journal_count)||!Array.isArray(report.by_currency))return false;
 let total=0;
 const seen=new Set<string>();
 for(const row of report.by_currency){
  if(!object(row)||!currency(row.currency)||seen.has(row.currency)||
     !count(row.recognitions)||row.recognitions===0||!moneyFields.every(k=>amount(row[k])))return false;
  seen.add(row.currency);total+=row.recognitions;
  if(!Number.isSafeInteger(total))return false;
 }
 return total===report.journal_count;
}
export type SettlementBalance={currency:string;kind:"payout"|"collection";obligation:number;recorded:number;remaining:number;excess:number};
export function parseSettlementRows(raw:unknown):SettlementBalance[]|null{
 if(!Array.isArray(raw))return null;
 const rows:SettlementBalance[]=[];
 const seen=new Set<string>();
 for(const row of raw){
  if(!object(row)||!currency(row.currency)||(row.kind!=="payout"&&row.kind!=="collection")||
    !amount(row.obligation)||!amount(row.recorded)||!amount(row.remaining)||!amount(row.excess))return null;
  const id=row.currency+":"+row.kind;
  if(seen.has(id))return null;
  // Both remaining and excess may be positive across different journals.
  const cents=[row.obligation,row.recorded,row.remaining,row.excess].map(n=>Math.round(n*100));
  if(!Number.isSafeInteger(cents[0]-cents[1])||!Number.isSafeInteger(cents[2]-cents[3])||cents[0]-cents[1]!==cents[2]-cents[3])return null;
  seen.add(id);
  rows.push({currency:row.currency,kind:row.kind,obligation:row.obligation,recorded:row.recorded,remaining:row.remaining,excess:row.excess});
 }
 return rows;
}
