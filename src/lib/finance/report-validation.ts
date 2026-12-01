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

const previewCounts=["subjects","completed","paid_rows","verified_paid_rows","preview_eligible","unverified_paid_subjects","duplicate_paid_subjects","refund_blocked","missing_terms","ambiguous_terms","overpriced_fee"] as const;
const previewAmounts=["provider_verified_gross","provisional_platform_fee","provisional_partner_allocation_if_platform_collects","provisional_platform_receivable_if_partner_collects"] as const;
export function validSettlementPreviewRows(report:Record<string,unknown>):boolean{
 if(report.timezone!=="Asia/Bishkek"||report.posted_financial_transactions!==0||
    typeof report.warning!=="string"||!object(report.counts)||!Array.isArray(report.by_currency))return false;
 const counts=report.counts;
 const subjects=counts.subjects;
 if(!count(subjects)||!previewCounts.every(k=>count(counts[k])&&(counts[k] as number)<=subjects))return false;
 if((counts.verified_paid_rows as number)>(counts.paid_rows as number)||
    (counts.preview_eligible as number)>(counts.verified_paid_rows as number)||
    (counts.preview_eligible as number)>(counts.completed as number))return false;
 let total=0;
 const seen=new Set<string>();
 for(const row of report.by_currency){
  if(!object(row)||!currency(row.currency)||seen.has(row.currency)||
     !count(row.eligible_count)||row.eligible_count===0||!previewAmounts.every(k=>amount(row[k])))return false;
  const [gross,fee,allocation,receivable]=previewAmounts.map(k=>Math.round((row[k] as number)*100));
  if(fee>gross||receivable>fee||allocation>gross-fee)return false;
  total+=row.eligible_count;
  if(!Number.isSafeInteger(total))return false;
  seen.add(row.currency);
 }
 return total===counts.preview_eligible;
}
