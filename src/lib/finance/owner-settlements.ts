import "server-only";
import {parseSettlementRows,type SettlementBalance as OwnerSettlementBalance} from "@/lib/finance/report-validation";
import {requireSuperAdmin} from "@/lib/auth/roles";
import {isSupabaseMode} from "@/lib/data/data-source";
import {createSupabaseServiceRoleClient} from "@/lib/supabase/service-role";

export async function readOwnerSettlementBalances():Promise<OwnerSettlementBalance[]|null>{
 const actor=await requireSuperAdmin();
 if(!actor.ok||!isSupabaseMode())return null;
 try{
  const {data,error}=await createSupabaseServiceRoleClient().rpc("kol_settlement_evidence_report_v1",{p_business_id:null});
  if(error||!data||data.kind!=="owner_attested_settlement_evidence"||data.business_id!==null||
     data.bank_verified!==false||data.money_transferred!==false||!Array.isArray(data.by_currency))return null;
  return parseSettlementRows(data.by_currency);
 }catch{return null;}
}
