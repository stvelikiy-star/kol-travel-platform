import {test} from "node:test";
import assert from "node:assert/strict";
import {validPostedJournalRows,parseSettlementRows} from "../src/lib/finance/report-validation.ts";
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
