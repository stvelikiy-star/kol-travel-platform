import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {test} from "node:test";
const page=readFileSync("src/app/admin/content/page.tsx","utf8");
const nav=readFileSync("src/components/layout/AdminLayout.tsx","utf8");
test("content editor has real server actions and role protection",()=>{
 assert.match(page,/requireRole\(\["super_admin",\s*"content_manager"\]\);\s*if\s*\(!actor\.ok\)\s*redirect\("\/not-authorized"\)/);
 assert.match(page,/action=\{saveAndReturn\}/);
 assert.match(page,/action=\{publishAndReturn\}/);
 assert.match(page,/action=\{restoreAndReturn\}/);
 assert.match(nav,/\/admin\/content/);
});
test("unavailable source is not replaced with fake data",()=>{
 assert.match(page,/const available = Boolean\(supabase/);
 assert.match(page,/Существующие страницы сайта остаются без изменений/);
 assert.doesNotMatch(page,/getMock/);
});

test("published home content has a locale-aware public read and preserves editorial text",()=>{
 const home=readFileSync("src/app/page.tsx","utf8");
 const read=readFileSync("src/lib/data/site-content-read.ts","utf8");
 const component=readFileSync("src/components/i18n/LocalizedSiteText.tsx","utf8");
 assert.match(home,/getPublishedSiteTextBlocks\(HOME_CONTENT_KEYS\)/);
 assert.match(read,/\.eq\("status", "published"\)\.in\("content_key",/);
 assert.match(component,/translate="no"/);
 assert.match(component,/missing\.join/);
 assert.match(page,/HOME_CONTENT_KEYS\.map/);
});
