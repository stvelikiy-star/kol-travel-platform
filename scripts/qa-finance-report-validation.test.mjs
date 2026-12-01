import {test} from "node:test";
import assert from "node:assert/strict";
import {validPostedJournalRows,parseSettlementRows,validSettlementPreviewRows} from "../src/lib/finance/report-validation.ts";
const empty={date_basis:"recognized_at",timezone:"Asia/Bishkek",actual_paid_payout:null,warning:"Documentary journal",journal_count:0,by_currency:[]};
const row={currency:"KGS",recognitions:1,verified_provider_gross:100,recognized_platform_fee:10,posted_partner_payable_before_payouts:90,posted_partner_receivable_before_collections:0};
const balance={currency:"KGS",kind:"payout",obligation:100,recorded:90,remaining:20,excess:10};
test("empty verified journal differs from missing or malformed data",()=>{
 assert.equal(validPostedJournalRows(empty),true);
 for(const value of [undefined,null,{},[null],[{}],[{...row,verified_provider_gross:null}],[{...row,recognized_platform_fee:"10"}],[{...row,recognized_platform_fee:NaN}],[{...row,recognized_platform_fee:-1}],[{...row,recognized_platform_fee:0.123}],[{...row,currency:"?"}],[row,row]])assert.equal(validPostedJournalRows({...empty,by_currency:value}),false);
 assert.equal(validPostedJournalRows({...empty,journal_count:1,by_currency:[row]}),true);
 assert.equal(validPostedJournalRows({...empty,journal_count:1,by_currency:[]}),false);
 assert.equal(validPostedJournalRows({...empty,actual_paid_payout:0}),false);
});
test("settlement records must reconcile; missing data never becomes zero",()=>{
 assert.deepEqual(parseSettlementRows([]),[]);
 assert.equal(parseSettlementRows(null),null);
 assert.deepEqual(parseSettlementRows([balance]),[balance]);
 for(const rows of [[null],[{...balance,remaining:null}],[{...balance,remaining:21}],[balance,balance],[{...balance,recorded:-1}],[{...balance,excess:Infinity}]])assert.equal(parseSettlementRows(rows),null);
});

const emptyPreview={timezone:"Asia/Bishkek",posted_financial_transactions:0,warning:"Provisional",counts:{subjects:0,completed:0,paid_rows:0,verified_paid_rows:0,preview_eligible:0,unverified_paid_subjects:0,duplicate_paid_subjects:0,refund_blocked:0,missing_terms:0,ambiguous_terms:0,overpriced_fee:0},by_currency:[]};
const previewRow={currency:"KGS",eligible_count:1,provider_verified_gross:100,provisional_platform_fee:10,provisional_partner_allocation_if_platform_collects:90,provisional_platform_receivable_if_partner_collects:0};
const validPreview={...emptyPreview,counts:{...emptyPreview.counts,subjects:1,completed:1,paid_rows:1,verified_paid_rows:1,preview_eligible:1},by_currency:[previewRow]};
test("preview counts and currency amounts must agree with the non-posting SQL report",()=>{
 assert.equal(validSettlementPreviewRows(emptyPreview),true);
 assert.equal(validSettlementPreviewRows(validPreview),true);
 assert.equal(validSettlementPreviewRows({...validPreview,by_currency:[{...previewRow,provisional_partner_allocation_if_platform_collects:0,provisional_platform_receivable_if_partner_collects:10}]}),true);
 for(const report of [
  {...emptyPreview,counts:{}},
  {...emptyPreview,posted_financial_transactions:1},
  {...validPreview,counts:{...validPreview.counts,subjects:0}},
  {...validPreview,counts:{...validPreview.counts,verified_paid_rows:0}},
  {...validPreview,by_currency:[]},
  {...validPreview,by_currency:[previewRow,previewRow]},
  {...validPreview,by_currency:[{...previewRow,eligible_count:2}]},
  {...validPreview,by_currency:[{...previewRow,provider_verified_gross:null}]},
  {...validPreview,by_currency:[{...previewRow,provisional_platform_fee:101}]},
  {...validPreview,by_currency:[{...previewRow,provisional_platform_receivable_if_partner_collects:11}]},
  {...validPreview,by_currency:[{...previewRow,provisional_partner_allocation_if_platform_collects:91}]},
  {...validPreview,by_currency:[{...previewRow,provisional_platform_fee:-1}]}
 ])assert.equal(validSettlementPreviewRows(report),false);
});
