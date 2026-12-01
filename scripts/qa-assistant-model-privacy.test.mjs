import {test} from "node:test";
import assert from "node:assert/strict";
import {requestPublishedArticle} from "../src/lib/assistant/model-request.ts";
const article={title:"Account access Alice",body:"How to reset password. Alice +996 555 123 456 alice@example.invalid https://example.invalid/orders/123",locale:"en",audience:"public",status:"published",kind:"guide"};
const config={enabled:true,key:"synthetic-fixture",model:"fixture-model",question:"How to recover account access?",locale:"en",articles:[{...article,status:"draft"},article,{...article,audience:"staff"}]};
const response=index=>new Response(JSON.stringify({status:"completed",output:[{type:"message",role:"assistant",content:[{type:"output_text",text:String(index)}]}]}));
test("request body contains only controlled search words and published projection",async()=>{
 let calls=0;
 const result=await requestPublishedArticle(config,async(url,options)=>{
  calls++;assert.equal(url,"https://api.openai.com/v1/responses");
  const body=JSON.parse(options.body),input=JSON.parse(body.input);
  assert.equal(body.store,false);assert.equal(input.question,"how to recover account access");
  assert.equal(input.candidates.length,1);assert.equal(input.candidates[0].index,2);
  assert.doesNotMatch(body.input,/Alice|alice|996|555|456|example\.invalid|orders\/123|synthetic-fixture/i);
  return response(2);
 });
 assert.equal(calls,1);assert.equal(result,1);
});
test("disabled, personal data, numbers, URLs, unknown words and private rows never call provider",async()=>{
 let calls=0;const send=async()=>{calls++;return response(1);};
 for(const c of [{...config,enabled:false},{...config,key:undefined},{...config,question:"How to reset Alice password?"},{...config,question:"How to reset 123 456 password?"},{...config,question:"How to reset alice@example.invalid?"},{...config,question:"https://example.invalid/orders/1"},{...config,question:"a".repeat(241)},{...config,articles:[{...article,audience:"staff"}]},{...config,articles:[{...article,status:"draft"}]}])assert.equal(await requestPublishedArticle(c,send),null);
 assert.equal(calls,0);
});
test("filtered indices and invalid model outputs fail closed",async()=>{
 for(const n of [0,1,3,99,"text"])assert.equal(await requestPublishedArticle(config,async()=>response(n)),null);
});
