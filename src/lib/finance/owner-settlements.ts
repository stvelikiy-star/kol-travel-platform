import "server-only";
import {requireSuperAdmin} from "@/lib/auth/roles";
import {isSupabaseMode} from "@/lib/data/data-source";
import {createSupabaseServiceRoleClient} from "@/lib/supabase/service-role";

type OwnerSettlementBalance = {
 currency:string;kind:"payout"|"collection";obligation:number;recorded:number;remaining:number;excess:number;
};

function validBalance(value:unknown):value is OwnerSettlementBalance {
 if(!value||typeof value!=="object"||Array.isArray(value))return false;
 const row=value as Record<string,unknown>;
 return typeof row.currency==="string"&&/^[A-Z]{3}$/.test(row.currency)&&
  (row.kind==="payout"||row.kind==="collection")&&
  [row.obligation,row.recorded,row.remaining,row.excess].every(n=>typeof n==="number"&&Number.isFinite(n));
}

export async function readOwnerSettlementBalances():Promise<OwnerSettlementBalance[]|null>{
 const actor=await requireSuperAdmin();
 if(!actor.ok||!isSupabaseMode())return null;
 try{
  const {data,error}=await createSupabaseServiceRoleClient().rpc("kol_settlement_evidence_report_v1",{p_business_id:null});
  if(error||!data||data.kind!=="owner_attested_settlement_evidence"||data.business_id!==null||
     data.bank_verified!==false||data.money_transferred!==false||!Array.isArray(data.by_currency)||
     !data.by_currency.every(validBalance))return null;
  const rows:OwnerSettlementBalance[]=data.by_currency;
  if(new Set(rows.map(row=>row.currency+":"+row.kind)).size!==rows.length)return null;
  return rows.map(({currency,kind,obligation,recorded,remaining,excess})=>({currency,kind,obligation,recorded,remaining,excess}));
 }catch{return null;}
}
