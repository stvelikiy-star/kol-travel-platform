import {test} from "node:test";
import assert from "node:assert/strict";
import {isolatePhotoCreditsImages} from "./qa-photo-credits-network.mjs";

test("photo-credit QA isolates only external images; app and other network errors remain visible",async()=>{
 let handler;
 const origins=await isolatePhotoCreditsImages({route:async(pattern,callback)=>{assert.equal(pattern,"**/*");handler=callback;}},"http://127.0.0.1:3100");
 async function route(url,type){
  const calls=[];
  await handler({request:()=>({url:()=>url,resourceType:()=>type}),fulfill:async value=>calls.push(["fixture",value]),continue:async()=>calls.push(["continue"])});
  return calls;
 }
 const external=await route("https://example.invalid/photo.jpg","image");
 assert.equal(external.length,1);assert.equal(external[0][0],"fixture");
 assert.equal(external[0][1].status,200);assert.equal(external[0][1].contentType,"image/svg+xml");
 assert.deepEqual(await route("http://127.0.0.1:3100/local.jpg","image"),[["continue"]]);
 assert.deepEqual(await route("https://example.invalid/api","fetch"),[["continue"]]);
 assert.deepEqual(await route("https://example.invalid/font.css","stylesheet"),[["continue"]]);
 assert.deepEqual([...origins],["https://example.invalid"]);
});
