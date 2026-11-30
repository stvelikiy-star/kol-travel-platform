import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
const s=readFileSync("src/lib/data/site-content-read.ts","utf8");
test("backend public reads use real SSR Supabase and safe fallback",()=>{
 assert.match(s,/isSupabaseMode\(\)/);assert.match(s,/createSupabaseServerClient\(\)/);
 assert.match(s,/source:"fallback"/);assert.match(s,/\.eq\("status","published"\)/);
 assert.doesNotMatch(s,/getMock|createSupabaseServiceRoleClient/);
});
test("ads and promotion use server enforced active status",()=>{
 const ad=s.slice(s.indexOf("export async function getActiveAdSlot"),s.indexOf("export async function getActivePromotions"));
 assert.match(ad,/status:"eq\.active"/);
 assert.match(ad,/is_active:"eq\.true"/);
 assert.match(ad,/starts_at:"lte\."\+now/);
 assert.match(ad,/ends_at:"gt\."\+now/);
 assert.match(ad,/await connection\(\)/);
 assert.match(ad,/cache: "no-store"/);
 assert.match(ad,/apikey: config\.publicKey/);
 assert.doesNotMatch(ad,/serviceRoleKey|createSupabaseServerClient\(/);
 assert.match(s,/\.eq\("is_active",true\)/);
 assert.match(s,/safeAdUrl/);
 assert.match(s,/!value\.startsWith\("\/\/"\)/);
});
test("guest rating is independent from editorial or ad score",()=>{
 assert.match(s,/public_listing_ratings/);
 assert.doesNotMatch(s,/editorial_scores/);
 assert.match(s,/uuidPattern\.test/);
});

test("public identifiers accept canonical UUIDs and reject malformed groups",()=>{
 const source=s.match(/const uuidPattern = \/(.+?)\/i;/);
 assert.ok(source);
 const pattern=new RegExp(source[1],"i");
 assert.equal(pattern.test("12345678-1234-4321-8765-123456789abc"),true);
 assert.equal(pattern.test("12345678-1234-4321-123456789abc"),false);
 assert.equal(pattern.test("not-a-uuid"),false);
});
