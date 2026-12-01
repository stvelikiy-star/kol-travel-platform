import { createHmac } from "node:crypto";
import { execFileSync } from "node:child_process";
import { createClient } from "@supabase/supabase-js";

const playwrightModule = process.env.KOL_PLAYWRIGHT_MODULE || "playwright";
const { chromium } = await import(playwrightModule);

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const secretApiKey = process.env.SECRET_KEY || process.env.SUPABASE_SECRET_KEY || serviceRoleKey;
const jwtSecret = process.env.JWT_SECRET;
const anonKey = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const localDbUrl = process.env.SUPABASE_LOCAL_DB_URL || "postgresql://postgres:postgres@127.0.0.1:54322/postgres";
const appBaseUrl = process.argv[2] || process.env.KOL_LOCAL_APP_BASE_URL;

if (!supabaseUrl || !serviceRoleKey || !secretApiKey || !anonKey || !localDbUrl || !appBaseUrl) {
  throw new Error("Local Admin catalog governance QA requires local Supabase credentials, database URL and application URL.");
}
function assertLocalUrl(value, label) {
  const url = new URL(value);
  if (url.hostname !== "127.0.0.1" && url.hostname !== "localhost") {
    throw new Error(`Refusing ${label} against non-local host: ${url.hostname}`);
  }
}
assertLocalUrl(supabaseUrl, "Admin governance Auth fixtures");
assertLocalUrl(localDbUrl, "Admin governance database fixtures");
assertLocalUrl(appBaseUrl, "Admin governance browser runtime");

const PASSWORD = "KolAdminGovernance!2026";
const RUN_SUFFIX = String(
  process.env.GITHUB_RUN_ID
    ? `${process.env.GITHUB_RUN_ID}-${process.env.GITHUB_RUN_ATTEMPT || "1"}`
    : `${Date.now()}-${process.pid}`
).replace(/[^a-zA-Z0-9-]/g, "-");
const specs = {
  superAdmin: { email: `qa-governance-super-${RUN_SUFFIX}@kol.test`, role: "super_admin" },
  supportAdmin: { email: `qa-governance-support-${RUN_SUFFIX}@kol.test`, role: "support_admin" },
  client: { email: `qa-governance-client-${RUN_SUFFIX}@kol.test`, role: "client" }
};

function base64UrlJson(value) { return Buffer.from(JSON.stringify(value)).toString("base64url"); }
function createLocalServiceRoleJwt(secret) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlJson({ alg: "HS256", typ: "JWT" });
  const payload = base64UrlJson({ iss: "supabase-demo", role: "service_role", iat: now, exp: now + 3600 });
  const signingInput = `${header}.${payload}`;
  const signature = createHmac("sha256", secret).update(signingInput).digest("base64url");
  return `${signingInput}.${signature}`;
}
function getLocalAuthAdminBearer() {
  if (serviceRoleKey.startsWith("eyJ")) return serviceRoleKey;
  if (!jwtSecret) throw new Error("JWT_SECRET is required for opaque local service-role credentials.");
  return createLocalServiceRoleJwt(jwtSecret);
}
const authAdminBearer = getLocalAuthAdminBearer();
async function authAdminRequest(path, { method = "GET", body } = {}) {
  const response = await fetch(`${supabaseUrl.replace(/\/$/, "")}/auth/v1/admin${path}`, {
    method,
    headers: {
      apikey: secretApiKey,
      Authorization: `Bearer ${authAdminBearer}`,
      Accept: "application/json",
      ...(body ? { "Content-Type": "application/json" } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await response.text();
  let payload = null;
  if (text) { try { payload = JSON.parse(text); } catch { payload = null; } }
  if (!response.ok) throw new Error(`Local GoTrue Admin ${method} ${path} failed with HTTP ${response.status}`);
  return payload;
}
function sqlLiteral(value) {
  if (value === null || value === undefined) return "null";
  return `'${String(value).replaceAll("'", "''")}'`;
}
function queryDbScalar(sql, label = "database query") {
  try {
    return execFileSync("psql", [localDbUrl, "-X", "-tA", "-v", "ON_ERROR_STOP=1", "-c", sql], {
      encoding: "utf8", stdio: ["ignore", "pipe", "pipe"]
    }).trim();
  } catch (error) {
    const stderr = error?.stderr ? String(error.stderr).trim() : "";
    throw new Error(`${label}: ${stderr || error?.message || error}`);
  }
}
function execDb(sql) {
  execFileSync("psql", [localDbUrl, "-X", "-v", "ON_ERROR_STOP=1", "-q"], {
    input: sql, encoding: "utf8", stdio: ["pipe", "pipe", "pipe"]
  });
}
function assertEqual(actual, expected, label) {
  if (String(actual) !== String(expected)) throw new Error(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}

async function createAuthUser(key) {
  const spec = specs[key];
  const payload = await authAdminRequest("/users", {
    method: "POST",
    body: {
      email: spec.email,
      password: PASSWORD,
      email_confirm: true,
      user_metadata: { name: `Admin governance QA ${key}`, local_admin_governance_qa: true }
    }
  });
  const user = payload?.user || payload;
  if (!user?.id) throw new Error(`Admin governance QA ${key} user returned no id`);
  return user.id;
}

const superAdminId = await createAuthUser("superAdmin");
const supportAdminId = await createAuthUser("supportAdmin");
const clientId = await createAuthUser("client");
const businessId = queryDbScalar("select gen_random_uuid()::text", "business id");
const categoryId = queryDbScalar("select gen_random_uuid()::text", "category id");
const referencedCategoryId = queryDbScalar("select gen_random_uuid()::text", "referenced category id");
const standaloneCategoryId = queryDbScalar("select gen_random_uuid()::text", "standalone category id");
const safeProductId = queryDbScalar("select gen_random_uuid()::text", "safe product id");
const invalidProductId = queryDbScalar("select gen_random_uuid()::text", "invalid product id");
const alcoholProductId = queryDbScalar("select gen_random_uuid()::text", "alcohol product id");
const browserProductId = queryDbScalar("select gen_random_uuid()::text", "browser product id");
const referenceProductId = queryDbScalar("select gen_random_uuid()::text", "reference product id");

execDb(`begin;
insert into public.user_profiles (user_id,full_name,email,locale,status) values
  (${sqlLiteral(superAdminId)}::uuid,'QA Governance Super Admin',${sqlLiteral(specs.superAdmin.email)},'ru','active'),
  (${sqlLiteral(supportAdminId)}::uuid,'QA Governance Support Admin',${sqlLiteral(specs.supportAdmin.email)},'ru','active'),
  (${sqlLiteral(clientId)}::uuid,'QA Governance Client',${sqlLiteral(specs.client.email)},'ru','active');
insert into public.user_roles (user_id,role,scope_id,is_active) values
  (${sqlLiteral(superAdminId)}::uuid,'super_admin',null,true),
  (${sqlLiteral(supportAdminId)}::uuid,'support_admin',null,true),
  (${sqlLiteral(clientId)}::uuid,'client',null,true);
insert into public.admin_profiles (user_id,admin_level,department) values
  (${sqlLiteral(superAdminId)}::uuid,'super_admin','QA Governance'),
  (${sqlLiteral(supportAdminId)}::uuid,'support_admin','QA Support');
insert into public.client_profiles (user_id,default_address) values (${sqlLiteral(clientId)}::uuid,'QA address');
insert into public.partners (id,owner_user_id,type,title,slug,description,location,status,business_status,rating) values
  (${sqlLiteral(businessId)}::uuid,null,'marketplace','QA Governance Business',${sqlLiteral(`qa-governance-${RUN_SUFFIX}`)},'Isolated governance QA','Cholpon-Ata','approved','online',5.0);
insert into public.categories (id,scope,title,slug,sort_order,status) values
  (${sqlLiteral(categoryId)}::uuid,'shop','QA Governance Shop',${sqlLiteral(`qa-governance-shop-${RUN_SUFFIX}`)},9100,'active'),
  (${sqlLiteral(referencedCategoryId)}::uuid,'shop','QA Referenced Category',${sqlLiteral(`qa-reference-${RUN_SUFFIX}`)},9200,'active'),
  (${sqlLiteral(standaloneCategoryId)}::uuid,'shop','QA Standalone Category',${sqlLiteral(`qa-standalone-${RUN_SUFFIX}`)},9300,'active');
insert into public.products (id,business_id,category_id,title,description,price,stock_qty,status,metadata) values
  (${sqlLiteral(safeProductId)}::uuid,${sqlLiteral(businessId)}::uuid,${sqlLiteral(categoryId)}::uuid,'QA Governance Product','Safe approved product',1200,12,'approved','{}'::jsonb),
  (${sqlLiteral(invalidProductId)}::uuid,${sqlLiteral(businessId)}::uuid,${sqlLiteral(categoryId)}::uuid,'QA Under Review Product','Cannot publish directly',1100,5,'under_review','{}'::jsonb),
  (${sqlLiteral(alcoholProductId)}::uuid,${sqlLiteral(businessId)}::uuid,${sqlLiteral(categoryId)}::uuid,'QA Vodka Product','Alcohol publish must fail',900,4,'approved','{}'::jsonb),
  (${sqlLiteral(browserProductId)}::uuid,${sqlLiteral(businessId)}::uuid,${sqlLiteral(categoryId)}::uuid,'QA Browser Publish Product','Browser governance candidate',1400,8,'approved','{}'::jsonb),
  (${sqlLiteral(referenceProductId)}::uuid,${sqlLiteral(businessId)}::uuid,${sqlLiteral(referencedCategoryId)}::uuid,'QA Reference Product','Blocks category archive',500,2,'rejected','{}'::jsonb);
commit;`);

function createUserClient() {
  return createClient(supabaseUrl, anonKey, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
}
async function signInClient(key) {
  const client = createUserClient();
  const { error } = await client.auth.signInWithPassword({ email: specs[key].email, password: PASSWORD });
  if (error) throw error;
  return client;
}
const superAdminApi = await signInClient("superAdmin");
const supportAdminApi = await signInClient("supportAdmin");
const clientApi = await signInClient("client");
const anonApi = createUserClient();

const { error: directProductError } = await superAdminApi.from("products").update({ status: "active" }).eq("id", safeProductId);
if (!directProductError) throw new Error("Direct product governance DML unexpectedly succeeded");
const { error: directCategoryError } = await superAdminApi.from("categories").update({ status: "archived" }).eq("id", standaloneCategoryId);
if (!directCategoryError) throw new Error("Direct category governance DML unexpectedly succeeded");
console.log("Admin governance direct DML fail-closed: PASS");

for (const [label, api] of [["support_admin", supportAdminApi], ["client", clientApi]]) {
  const { error: itemError } = await api.rpc("admin_catalog_governance_atomic", {
    p_item_id: safeProductId, p_domain: "products", p_action: "publish",
    p_request_id: `wrong-item-${label}-${RUN_SUFFIX}`, p_reason: "Wrong role denial QA"
  });
  if (!itemError) throw new Error(`${label} unexpectedly executed catalog governance RPC`);
  const { error: categoryError } = await api.rpc("admin_catalog_category_atomic", {
    p_category_id: null, p_action: "create", p_request_id: `wrong-cat-${label}-${RUN_SUFFIX}`,
    p_fields: { title: "Wrong Role", slug: `wrong-role-${label}-${RUN_SUFFIX.toLowerCase()}`, scope: "shop", parent_id: "", sort_order: "0" },
    p_reason: "Wrong role denial QA"
  });
  if (!categoryError) throw new Error(`${label} unexpectedly executed category governance RPC`);
}
console.log("Admin governance wrong-role denial: PASS");

const publishRequest = `publish-${RUN_SUFFIX}`;
const publishReason = "QA approved product publication";
const { data: publishData, error: publishError } = await superAdminApi.rpc("admin_catalog_governance_atomic", {
  p_item_id: safeProductId, p_domain: "products", p_action: "publish",
  p_request_id: publishRequest, p_reason: publishReason
});
if (publishError || publishData?.ok !== true || publishData?.status !== "active") {
  throw new Error(`Publish failed: ${publishError?.message || JSON.stringify(publishData)}`);
}
assertEqual(queryDbScalar(`select status from public.products where id=${sqlLiteral(safeProductId)}::uuid`), "active", "Published product status");
assertEqual(queryDbScalar(`select count(*) from public.audit_logs where entity_id=${sqlLiteral(safeProductId)}::uuid and action='admin_catalog_publish' and request_id=${sqlLiteral(publishRequest)}`), "1", "Publish audit count");
const { data: publicPublished, error: publicPublishedError } = await anonApi.from("products").select("id").eq("id", safeProductId);
if (publicPublishedError) throw publicPublishedError;
assertEqual(publicPublished?.length ?? 0, 1, "Published active product visible to anon");
console.log("Admin publish -> public active visibility + audit: PASS");

const { data: replayData, error: replayError } = await superAdminApi.rpc("admin_catalog_governance_atomic", {
  p_item_id: safeProductId, p_domain: "products", p_action: "publish",
  p_request_id: publishRequest, p_reason: publishReason
});
if (replayError || replayData?.idempotent !== true) throw new Error("Publish idempotent replay failed");
assertEqual(queryDbScalar(`select count(*) from public.audit_logs where entity_id=${sqlLiteral(safeProductId)}::uuid and request_id=${sqlLiteral(publishRequest)}`), "1", "Publish replay audit count");
console.log("Admin governance idempotent replay: PASS");

const { data: unpublishData, error: unpublishError } = await superAdminApi.rpc("admin_catalog_governance_atomic", {
  p_item_id: safeProductId, p_domain: "products", p_action: "unpublish",
  p_request_id: `unpublish-${RUN_SUFFIX}`, p_reason: "QA remove public visibility"
});
if (unpublishError || unpublishData?.status !== "approved") throw new Error(`Unpublish failed: ${unpublishError?.message || JSON.stringify(unpublishData)}`);
const { data: publicUnpublished } = await anonApi.from("products").select("id").eq("id", safeProductId);
assertEqual(publicUnpublished?.length ?? 0, 0, "Unpublished product hidden from anon");
console.log("Admin unpublish removes public visibility: PASS");

const { error: invalidPublishError } = await superAdminApi.rpc("admin_catalog_governance_atomic", {
  p_item_id: invalidProductId, p_domain: "products", p_action: "publish",
  p_request_id: `invalid-publish-${RUN_SUFFIX}`, p_reason: "Invalid transition QA"
});
if (!invalidPublishError) throw new Error("under_review -> active publish unexpectedly succeeded");
assertEqual(queryDbScalar(`select status from public.products where id=${sqlLiteral(invalidProductId)}::uuid`), "under_review", "Invalid publish leaves status");
console.log("Admin invalid publish transition fail-closed: PASS");

const { error: alcoholPublishError } = await superAdminApi.rpc("admin_catalog_governance_atomic", {
  p_item_id: alcoholProductId, p_domain: "products", p_action: "publish",
  p_request_id: `alcohol-publish-${RUN_SUFFIX}`, p_reason: "Alcohol publish must remain blocked"
});
if (!alcoholPublishError) throw new Error("Alcohol-like publish unexpectedly succeeded");
assertEqual(queryDbScalar(`select status from public.products where id=${sqlLiteral(alcoholProductId)}::uuid`), "approved", "Alcohol product stays approved/non-public");
console.log("Admin alcohol publish fail-closed: PASS");

const { data: archiveData, error: archiveError } = await superAdminApi.rpc("admin_catalog_governance_atomic", {
  p_item_id: safeProductId, p_domain: "products", p_action: "archive",
  p_request_id: `archive-item-${RUN_SUFFIX}`, p_reason: "QA archive controlled item"
});
if (archiveError || archiveData?.status !== "archived") throw new Error(`Catalog archive failed: ${archiveError?.message || JSON.stringify(archiveData)}`);
assertEqual(queryDbScalar(`select status from public.products where id=${sqlLiteral(safeProductId)}::uuid`), "archived", "Archived product status");
console.log("Admin catalog archive + audit authority: PASS");

const createCategoryRequest = `create-category-${RUN_SUFFIX}`;
const createdSlug = `qa-created-${RUN_SUFFIX.toLowerCase()}`;
const { data: createdCategory, error: createCategoryError } = await superAdminApi.rpc("admin_catalog_category_atomic", {
  p_category_id: null,
  p_action: "create",
  p_request_id: createCategoryRequest,
  p_fields: { title: "QA Created Category", slug: createdSlug, scope: "shop", parent_id: "", sort_order: "9400" },
  p_reason: "Create canonical QA category"
});
if (createCategoryError || createdCategory?.ok !== true || !createdCategory?.category_id) {
  throw new Error(`Category create failed: ${createCategoryError?.message || JSON.stringify(createdCategory)}`);
}
const createdCategoryId = createdCategory.category_id;
assertEqual(queryDbScalar(`select status from public.categories where id=${sqlLiteral(createdCategoryId)}::uuid`), "active", "Created category active");
const { data: publicCreatedCategory, error: publicCategoryError } = await anonApi.from("categories").select("id").eq("id", createdCategoryId);
if (publicCategoryError) throw publicCategoryError;
assertEqual(publicCreatedCategory?.length ?? 0, 1, "Created active category public");
console.log("Admin category create + public taxonomy visibility: PASS");

const { data: categoryReplay, error: categoryReplayError } = await superAdminApi.rpc("admin_catalog_category_atomic", {
  p_category_id: null,
  p_action: "create",
  p_request_id: createCategoryRequest,
  p_fields: { title: "QA Created Category", slug: createdSlug, scope: "shop", parent_id: "", sort_order: "9400" },
  p_reason: "Create canonical QA category"
});
if (categoryReplayError || categoryReplay?.idempotent !== true) throw new Error("Category create idempotent replay failed");
console.log("Admin category idempotent replay: PASS");

const { error: alcoholCategoryError } = await superAdminApi.rpc("admin_catalog_category_atomic", {
  p_category_id: null,
  p_action: "create",
  p_request_id: `alcohol-category-${RUN_SUFFIX}`,
  p_fields: { title: "Vodka", slug: `vodka-${RUN_SUFFIX.toLowerCase()}`, scope: "shop", parent_id: "", sort_order: "9500" },
  p_reason: "Alcohol category must remain blocked"
});
if (!alcoholCategoryError) throw new Error("Alcohol-like category creation unexpectedly succeeded");
console.log("Admin alcohol category fail-closed: PASS");

const { error: referencedArchiveError } = await superAdminApi.rpc("admin_catalog_category_atomic", {
  p_category_id: referencedCategoryId,
  p_action: "archive",
  p_request_id: `archive-referenced-${RUN_SUFFIX}`,
  p_fields: {},
  p_reason: "Referenced category archive must fail"
});
if (!referencedArchiveError) throw new Error("Referenced category archive unexpectedly succeeded");
assertEqual(queryDbScalar(`select status from public.categories where id=${sqlLiteral(referencedCategoryId)}::uuid`), "active", "Referenced category remains active");
console.log("Referenced category archive fail-closed: PASS");

const { data: standaloneArchive, error: standaloneArchiveError } = await superAdminApi.rpc("admin_catalog_category_atomic", {
  p_category_id: standaloneCategoryId,
  p_action: "archive",
  p_request_id: `archive-standalone-${RUN_SUFFIX}`,
  p_fields: {},
  p_reason: "Archive unused QA category"
});
if (standaloneArchiveError || standaloneArchive?.status !== "archived") throw new Error(`Standalone category archive failed: ${standaloneArchiveError?.message || JSON.stringify(standaloneArchive)}`);
const { data: publicArchivedCategory } = await anonApi.from("categories").select("id").eq("id", standaloneCategoryId);
assertEqual(publicArchivedCategory?.length ?? 0, 0, "Archived category hidden from anon");
console.log("Unused category archive removes public taxonomy visibility: PASS");

const browser = await chromium.launch({ headless: true });
async function loginBrowser(page, key, nextPath) {
  const response = await page.goto(`${appBaseUrl}/login?next=${encodeURIComponent(nextPath)}`, { waitUntil: "domcontentloaded" });
  const emailInput = page.locator('input[name="email"]');
  const passwordInput = page.locator('input[name="password"]');
  try {
    await emailInput.waitFor({ timeout: 10000 });
    await passwordInput.waitFor({ timeout: 10000 });
  } catch (error) {
    const body = (await page.locator("body").innerText().catch(() => "<body unavailable>")).slice(0, 1200);
    throw new Error(`Governance login unavailable for ${key}: url=${page.url()} http=${response?.status() ?? "unknown"} body=${JSON.stringify(body)} cause=${error?.message || error}`);
  }
  await emailInput.fill(specs[key].email);
  await passwordInput.fill(PASSWORD);
  await Promise.all([
    page.waitForURL((url) => url.pathname === nextPath, { timeout: 15000 }),
    page.locator('button[type="submit"]').click()
  ]);
}

const superContext = await browser.newContext();
const superPage = await superContext.newPage();
await loginBrowser(superPage, "superAdmin", "/admin/catalog/products");
await superPage.getByText("QA Browser Publish Product", { exact: true }).waitFor({ timeout: 10000 });
const publishForm = superPage.locator(`form:has(input[name="itemId"][value="${browserProductId}"]):has(input[name="action"][value="publish"])`);
await publishForm.waitFor({ timeout: 10000 });
const browserPublishRequest = await publishForm.locator('input[name="requestId"]').inputValue();
await publishForm.locator('input[name="reason"]').fill("Browser QA publish through server action");
await Promise.all([
  superPage.waitForURL((url) => url.pathname === "/admin/catalog/products" && url.searchParams.get("adminCatalogGovernance") === "success" && url.searchParams.get("action") === "publish", { timeout: 15000 }),
  publishForm.getByRole("button", { name: "Опубликовать" }).click()
]);
assertEqual(queryDbScalar(`select status from public.products where id=${sqlLiteral(browserProductId)}::uuid`), "active", "Browser publish product status");
assertEqual(queryDbScalar(`select count(*) from public.audit_logs where entity_id=${sqlLiteral(browserProductId)}::uuid and action='admin_catalog_publish' and request_id=${sqlLiteral(browserPublishRequest)}`), "1", "Browser publish audit");
console.log("Super-admin browser publish -> server action -> RPC -> DB: PASS");

await superPage.goto(`${appBaseUrl}/admin/catalog/categories`, { waitUntil: "domcontentloaded" });
const createForm = superPage.getByTestId("admin-category-create-form");
await createForm.waitFor({ timeout: 10000 });
const browserCategorySlug = `browser-category-${RUN_SUFFIX.toLowerCase()}`;
await createForm.locator('input[name="title"]').fill("Browser QA Category");
await createForm.locator('input[name="slug"]').fill(browserCategorySlug);
await createForm.locator('select[name="scope"]').selectOption("shop");
await createForm.locator('input[name="sortOrder"]').fill("9600");
await createForm.locator('input[name="reason"]').fill("Browser QA category create");
await Promise.all([
  superPage.waitForURL((url) => url.pathname === "/admin/catalog/categories" && url.searchParams.get("adminCategoryAction") === "success" && url.searchParams.get("action") === "create", { timeout: 15000 }),
  createForm.getByRole("button", { name: "Создать категорию" }).click()
]);
assertEqual(queryDbScalar(`select count(*) from public.categories where slug=${sqlLiteral(browserCategorySlug)} and status='active'`), "1", "Browser category create DB row");
console.log("Super-admin browser category create -> server action -> RPC -> DB: PASS");
 
// Finance uses the same isolated owner/client/business, never cloud or bank data.
const financeKey = "qa-owner-finance-" + RUN_SUFFIX;
const financeDate = queryDbScalar("select (now() at time zone 'Asia/Bishkek')::date::text");
const financeOrder = queryDbScalar("select gen_random_uuid()::text");
const financePayment = queryDbScalar("select gen_random_uuid()::text");
execDb(`BEGIN;
INSERT INTO public.orders(id,client_id,business_id,type,status,subtotal,delivery_fee,discount,total,payment_status,metadata)
VALUES(${sqlLiteral(financeOrder)}::uuid,${sqlLiteral(clientId)}::uuid,${sqlLiteral(businessId)}::uuid,'food','completed',1000,0,0,1000,'paid','{"qa_only":true}');
INSERT INTO public.payments(id,user_id,order_id,method,status,amount,provider,provider_reference,metadata)
VALUES(${sqlLiteral(financePayment)}::uuid,${sqlLiteral(clientId)}::uuid,${sqlLiteral(financeOrder)}::uuid,'qa-only','paid',1000,'qa-fixture-only',${sqlLiteral(financeKey)},'{"qa_only":true}');
INSERT INTO private.payment_provider_events(provider,event_id,provider_reference,event_type,requested_status,amount,payload_hash,processing_status,payment_id,metadata,processed_at)
VALUES('qa-fixture-only',${sqlLiteral(financeKey+'-event')},${sqlLiteral(financeKey)},'qa_synthetic','paid',1000,repeat('a',64),'applied',${sqlLiteral(financePayment)}::uuid,'{"qa_only":true}',now());
INSERT INTO public.kol_finance_terms_v1(business_id,service_line,currency,rate_percent,fixed_fee,collection_model,valid_from,valid_until,agreement_reference,approved_by)
VALUES(${sqlLiteral(businessId)}::uuid,'food','KGS',15,0,'platform',${sqlLiteral(financeDate)}::date-1,${sqlLiteral(financeDate)}::date+2,${sqlLiteral(financeKey+'-contract')},${sqlLiteral(superAdminId)}::uuid);
SET LOCAL ROLE service_role;
DO $finance$
DECLARE j jsonb; req jsonb; x jsonb; rid uuid;
BEGIN
 j:=public.kol_post_verified_recognition_v1('order',${sqlLiteral(financeOrder)}::uuid,${sqlLiteral(financeKey+'-journal')},${sqlLiteral(superAdminId)}::uuid,'QA ONLY browser recognition');
 IF (j->>'platform_fee')::numeric IS DISTINCT FROM 150::numeric THEN RAISE EXCEPTION 'finance commission mismatch';END IF;
 req:=public.kol_create_finance_request_v1('refund',${sqlLiteral(financePayment)}::uuid,200,${sqlLiteral(clientId)}::uuid,${sqlLiteral(financeKey+'-refund')},'QA ONLY browser refund');
 rid:=(req->>'request_id')::uuid;
 x:=public.kol_decide_finance_request_v1(rid,'approved',${sqlLiteral(superAdminId)}::uuid,'QA ONLY independent approval');
 IF x->>'money_transferred' IS DISTINCT FROM 'false' THEN RAISE EXCEPTION 'unexpected transfer';END IF;
 x:=public.kol_record_refund_adjustment_v1(rid,30,${sqlLiteral(financeKey+'-adjustment')},${sqlLiteral(financeDate)}::date,${sqlLiteral(superAdminId)}::uuid,null);
 IF x->>'ok' IS DISTINCT FROM 'true' THEN RAISE EXCEPTION 'adjustment failed';END IF;
 x:=public.kol_post_finance_cost_v1('expense',70,'KGS','logistics',${sqlLiteral(businessId)}::uuid,${sqlLiteral(financeKey+'-document')},${sqlLiteral(superAdminId)}::uuid,'QA ONLY browser cost approval',${sqlLiteral(financeKey+'-cost')},null);
 IF (x->>'recognized_cost')::numeric IS DISTINCT FROM 70::numeric THEN RAISE EXCEPTION 'cost mismatch';END IF;
END $finance$;
COMMIT;`);
await superPage.goto(`${appBaseUrl}/owner/analytics?month=${financeDate.slice(0,7)}`, {waitUntil:"domcontentloaded"});
await superPage.getByText("Финансовый результат по учтённым операциям",{exact:true}).waitFor({timeout:15000});
const moneyText = amount => new Intl.NumberFormat("ru-RU",{minimumFractionDigits:2,maximumFractionDigits:2}).format(amount).replace(/\s/g,"");
for(const [label, amount] of [["Признанная комиссия",150],["Корректировка комиссии по документам",30],["Начисленные расходы",70],["Результат по проведённым записям",50],["Подтверждённый оборот по проводкам",1000],["Начислено партнёрам до выплат",850]]){
 const cell=superPage.locator("div").filter({has:superPage.locator("p", {hasText:new RegExp("^"+label+"$")})}).filter({has:superPage.locator("strong")}).last();
 await cell.waitFor({timeout:15000});
 const rendered=(await cell.locator("strong").innerText()).replace(/\s/g,"");
 assertEqual(rendered,moneyText(amount)+"KGS","OWNER finance "+label);
}
await superPage.getByText("Разница признанных комиссий и начисленных расходов не является чистой прибылью:",{exact:false}).waitFor({timeout:10000});
console.log("OWNER finance browser: real journal 150 - adjustment 30 - costs 70 = accrued 50 KGS: PASS");



/* Actual published content and storage readback, in this disposable environment. */
const contentKey = "home.hero.subtitle";
const editorial = {ru:"Проверка публикации KOL "+RUN_SUFFIX,ky:"Жарыялоону текшерүү KOL "+RUN_SUFFIX,en:"Editorial publication check KOL "+RUN_SUFFIX};
const publicContext = await browser.newContext();
const publicPage = await publicContext.newPage();
async function contentPage() {
  await superPage.goto(appBaseUrl+"/admin/content",{waitUntil:"domcontentloaded"});
  await superPage.locator('form:has(input[name="content_key"][list])').waitFor({timeout:15000});
}
async function contentSubmit(form, result) {
  await Promise.all([
    superPage.waitForURL(url=>url.pathname==="/admin/content"&&url.searchParams.get("result")===result,{timeout:20000}),
    form.locator('button[type="submit"]').click()
  ]);
}
async function saveText(locale,value) {
  await contentPage();
  const form=superPage.locator('form:has(input[name="content_key"][list])');
  await form.locator('input[name="content_key"]').fill(contentKey);
  await form.locator('select[name="locale"]').selectOption(locale);
  await form.locator('textarea[name="value"]').fill(value);
  await contentSubmit(form,"saved");
}
async function publishText(locale) {
  await contentPage();
  const form=superPage.locator('form:has(input[name="content_key"][value="'+contentKey+'"]):has(input[name="locale"][value="'+locale+'"]):has(input[name="version"])').filter({has:superPage.getByRole("button",{name:/^Опубликовать v/})});
  await contentSubmit(form,"published");
}
async function assertHomepage(locale,value) {
  await publicPage.goto(appBaseUrl+"/",{waitUntil:"domcontentloaded"});
  await publicPage.waitForFunction(()=>!!document.documentElement.dataset.kolLocale);
  if(await publicPage.locator("html").getAttribute("lang")!==locale) {
    await publicPage.locator('[data-language-option="'+locale+'"]:visible').first().click();
  }
  await publicPage.waitForFunction(l=>document.documentElement.lang===l,locale);
  await publicPage.getByText(value,{exact:true}).filter({visible:true}).waitFor({timeout:15000});
}
for(const [locale,value] of Object.entries(editorial)){
  await saveText(locale,value);
  const {data,error}=await anonApi.from("site_content").select("value").eq("content_key",contentKey).eq("locale",locale);
  if(error)throw error;
  assertEqual(data?.length??0,0,"Draft must not be public");
  await publishText(locale);
  await assertHomepage(locale,value);
}
const {error:forbiddenContent}=await clientApi.rpc("kol_site_content_write_v1",{p_operation:"draft",p_key:contentKey,p_locale:"ru",p_value:"unauthorized",p_version:null});
if(!forbiddenContent)throw Error("Client edited site content");
await saveText("ru",editorial.ru+" second");
await assertHomepage("ru",editorial.ru);
await publishText("ru");
await assertHomepage("ru",editorial.ru+" second");
await contentPage();
const restoreForm=superPage.locator('form:has(input[name="content_key"][value="'+contentKey+'"]):has(input[name="locale"][value="ru"]):has(input[name="version"][value="1"])').filter({has:superPage.getByRole("button",{name:"Восстановить",exact:true})});
await contentSubmit(restoreForm,"restored");
await assertHomepage("ru",editorial.ru);
console.log("OWNER content browser: draft privacy, RU/KY/EN publish, edit and restore on homepage: PASS");

const png=Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=","base64");
const {error:forbiddenUpload}=await clientApi.storage.from("site-visuals").upload("banner/00000000-0000-4000-8000-000000000001.png",png,{contentType:"image/png",upsert:false});
if(!forbiddenUpload)throw Error("Client uploaded site visual");
async function uploadVisual(kind) {
  await contentPage();
  const form=superPage.locator('form:has(input[name="kind"][value="'+kind+'"])');
  await form.locator('input[name="file"]').setInputFiles({name:"qa.png",mimeType:"image/png",buffer:png});
  await contentSubmit(form,"uploaded");
  const url=queryDbScalar("select value from public.site_content where content_key="+sqlLiteral("home.visual."+kind)+" and locale='ru' and status='draft'");
  if(!url.startsWith(supabaseUrl.replace(/\/$/,"")+"/storage/v1/object/public/site-visuals/"+kind+"/"))throw Error("Unexpected uploaded URL");
  const response=await fetch(url);
  if(!response.ok||!Buffer.from(await response.arrayBuffer()).equals(png))throw Error("Stored image bytes mismatch");
  return url;
}
async function publishVisual(kind) {
  await contentPage();
  const form=superPage.locator('form:has(input[name="content_key"][value="home.visual.'+kind+'"]):has(input[name="version"])').filter({has:superPage.getByRole("button",{name:"Опубликовать изображение",exact:true})});
  await contentSubmit(form,"published");
}
const backgroundUrl=await uploadVisual("background");
await publishVisual("background");
const bannerUrl=await uploadVisual("banner");
await publishVisual("banner");
await contentPage();
await superPage.locator('input[name="banner_link"]').fill("/tours");
await contentSubmit(superPage.locator('form:has(input[name="banner_link"])'),"saved");
await contentPage();
await contentSubmit(superPage.locator('form:has(input[name="content_key"][value="home.visual.banner_link"])').filter({has:superPage.getByRole("button",{name:"Опубликовать ссылку баннера",exact:true})}),"published");
await publicPage.goto(appBaseUrl+"/",{waitUntil:"domcontentloaded"});
const publicBanner=publicPage.locator('img[src="'+bannerUrl+'"]');
await publicBanner.waitFor({timeout:15000});
assertEqual(await publicBanner.locator("..").getAttribute("href"),"/tours","Published banner link");
if(!(await publicPage.locator("main.kol-home").getAttribute("style"))?.includes(backgroundUrl))throw Error("Published background not rendered");
const secondBannerUrl=await uploadVisual("banner");
if(secondBannerUrl===bannerUrl)throw Error("Image upload overwrote previous object");
await publishVisual("banner");
await publicPage.goto(appBaseUrl+"/",{waitUntil:"domcontentloaded"});
await publicPage.locator('img[src="'+secondBannerUrl+'"]').waitFor({timeout:15000});
await contentPage();
const restoreBanner=superPage.locator('form:has(input[name="content_key"][value="home.visual.banner"]):has(input[name="version"][value="1"])').filter({has:superPage.getByRole("button",{name:"Восстановить",exact:true})});
await contentSubmit(restoreBanner,"restored");
await publicPage.goto(appBaseUrl+"/",{waitUntil:"domcontentloaded"});
await publicPage.locator('img[src="'+bannerUrl+'"]').waitFor({timeout:15000});
// Public advertising uses the anonymous audience, never editor privileges.
const adFixtures = [["top_strip","/"],["home_between","/"],["catalog_inline","/stays"],["cart_banner","/cart"]];
for (const [slot,path] of adFixtures) {
 const adTitle = "QA campaign "+slot+" "+RUN_SUFFIX;
 const {data:ad,error:adError} = await superAdminApi.from("site_ad_campaigns").insert({
   slot_code:slot,advertiser_name:"QA ONLY",title_ru:adTitle,title_ky:adTitle+" KG",title_en:adTitle+" EN",
   starts_at:new Date(Date.now()-60000).toISOString(),ends_at:new Date(Date.now()+3600000).toISOString(),
   price_kgs:0,status:"draft",link_url:"/tours",disclosure_label:"Реклама",created_by:superAdminId
 }).select("id").single();
 if(adError||!ad?.id)throw Error("Ad fixture: "+adError?.message);
 await publicPage.goto(appBaseUrl+path,{waitUntil:"domcontentloaded"});
 assertEqual(await publicPage.locator('[data-ad-slot="'+slot+'"]').count(),0,"Draft campaign hidden");
 const {error:activateError}=await superAdminApi.from("site_ad_campaigns").update({status:"active"}).eq("id",ad.id);
 if(activateError)throw activateError;
 const {data:publicSlot,error:slotError}=await anonApi.from("site_ad_slots").select("code").eq("code",slot).eq("is_active",true).maybeSingle();
 if(slotError||publicSlot?.code!==slot)throw Error("Public slot "+slot+": "+(slotError?.message??"not enabled"));
 const now=new Date().toISOString();
 const {data:publicAd,error:publicAdError}=await anonApi.from("site_ad_campaigns")
   .select("id,slot_code,title_ru,title_ky,title_en,image_path,link_url,disclosure_label")
   .eq("slot_code",slot).eq("status","active").lte("starts_at",now).gt("ends_at",now)
   .order("priority",{ascending:true}).order("id",{ascending:true}).limit(1).maybeSingle();
 if(publicAdError||publicAd?.id!==ad.id)throw Error("Anonymous campaign read "+slot+": "+(publicAdError?.message??"unexpected record"));
 console.log("Public campaign API read "+slot+": PASS");
 await publicPage.goto(appBaseUrl+path,{waitUntil:"domcontentloaded"});
 const rendered=publicPage.locator('[data-ad-slot="'+slot+'"]');
 try {
   await rendered.waitFor({timeout:15000});
   await publicPage.waitForFunction(()=>document.documentElement.lang==="ru",null,{timeout:10000});
   const titleNode=rendered.locator('p [data-kol-editor-locale~="ru"]');
   await titleNode.waitFor({timeout:10000});
   assertEqual(await titleNode.innerText(),adTitle,"Russian campaign title");
 } catch(error) {
   throw Error("Public campaign DOM "+slot+"; lang="+await publicPage.locator("html").getAttribute("lang")+"; slot count="+await rendered.count()+"; text="+JSON.stringify(await rendered.allTextContents())+"; "+error.message);
 }
 assertEqual(await rendered.locator("a").getAttribute("rel"),"sponsored noopener noreferrer","Advertising link disclosure");
 const {error:pauseError}=await superAdminApi.from("site_ad_campaigns").update({status:"paused"}).eq("id",ad.id);
 if(pauseError)throw pauseError;
 await publicPage.goto(appBaseUrl+path,{waitUntil:"domcontentloaded"});
 assertEqual(await publicPage.locator('[data-ad-slot="'+slot+'"]').count(),0,"Paused campaign hidden");
}
console.log("Public ads browser: four slots, draft/active/paused and sponsored disclosure: PASS");
await publicContext.close();
console.log("OWNER visuals browser: real upload bytes, publish background/banner/link, restore, client denied: PASS");

// Same signed-in OWNER browser, separate public-answer preview.
const kbKey="qa_assistant_"+RUN_SUFFIX.replaceAll("-","_");
const kbTitles={ru:"Карбункул проверка",ky:"Карбункул текшерүү",en:"Carbuncle verification"};
for(const [locale,title] of Object.entries(kbTitles)){
 const {error}=await superAdminApi.from("kol_ai_materials_v1").insert({
  material_key:kbKey,locale,kind:"faq",audience:"public",title,body:title+" approved",status:"published"
 });
 if(error)throw error;
}
for(const audience of ["staff","public"]){
 const {error}=await superAdminApi.from("kol_ai_materials_v1").insert({
  material_key:kbKey+"_"+audience,locale:"ru",kind:"faq",audience,title:"Карбункул закрытый",body:"QA PRIVATE SENTINEL",status:audience==="staff"?"published":"draft"
 });
 if(error)throw error;
}
await superPage.goto(appBaseUrl+"/",{waitUntil:"domcontentloaded"});
await superPage.getByRole("button",{name:"Открыть помощника",exact:true}).click();
const assistant=superPage.getByRole("region",{name:"Помощник KÖL",exact:true});
await assistant.getByRole("textbox").fill("Карбункул");
await assistant.getByRole("button",{name:"Найти ответ",exact:true}).click();
await assistant.getByText(kbTitles.ru+" approved",{exact:true}).waitFor({timeout:15000});
assertEqual(await assistant.getByText("QA PRIVATE SENTINEL",{exact:true}).count(),0,"Private or draft KB leaked");
for (const [locale,openLabel,regionLabel,submitLabel,question] of [
 ["ky","Жардамчыны ачуу","KÖL жардамчысы","Жооп табуу","Карбункул"],
 ["en","Open assistant","KÖL assistant","Find answer","Carbuncle"]
]){
 await superPage.locator('[data-language-option="'+locale+'"]:visible').first().click();
 await superPage.waitForFunction(l=>document.documentElement.lang===l,locale);
 const translatedAssistant=superPage.getByRole("region",{name:regionLabel,exact:true});
 if(await translatedAssistant.count()===0)await superPage.getByRole("button",{name:openLabel,exact:true}).click();
 await translatedAssistant.getByRole("textbox").fill(question);
 await translatedAssistant.getByRole("button",{name:submitLabel,exact:true}).click();
 await translatedAssistant.getByText(kbTitles[locale]+" approved",{exact:true}).waitFor({timeout:15000});
 assertEqual(await translatedAssistant.getByText(kbTitles.ru+" approved",{exact:true}).count(),0,"Wrong language knowledge returned");
}
await superPage.locator('[data-language-option="ru"]:visible').first().click();
await superPage.waitForFunction(()=>document.documentElement.lang==="ru");
if(await assistant.count()===0)await superPage.getByRole("button",{name:"Открыть помощника",exact:true}).click();
await assistant.getByRole("textbox").fill("Возврат платежа");
await assistant.getByRole("button",{name:"Найти ответ",exact:true}).click();
await assistant.getByText("Для этого вопроса нужна помощь сотрудника.",{exact:true}).waitFor({timeout:15000});
// Isolated, non-demo inventory with price override, two nights and a gap.
const assistantStayId=queryDbScalar("select gen_random_uuid()");
const assistantRoomId=queryDbScalar("select gen_random_uuid()");
const assistantTourId=queryDbScalar("select gen_random_uuid()");
const assistantScheduleId=queryDbScalar("select gen_random_uuid()");
const dates=[3,4,5,6].map(offset=>new Date(Date.now()+offset*86400000).toISOString().slice(0,10));
execDb(`begin;
insert into public.stays(id,business_id,title,slug,type,description,location,price_from,status)
values (${sqlLiteral(assistantStayId)},${sqlLiteral(businessId)},'QA Assistant Stay','qa-assistant-stay','hotel','Disposable inventory','QA Assistant Bay',1000,'active');
insert into public.rooms(id,stay_id,business_id,title,capacity,price_per_night,status)
values (${sqlLiteral(assistantRoomId)},${sqlLiteral(assistantStayId)},${sqlLiteral(businessId)},'QA Assistant Room',3,1000,'active');
insert into public.room_availability(room_id,date,status,available_count,price_override) values
(${sqlLiteral(assistantRoomId)},${sqlLiteral(dates[0])},'available',1,1200),
(${sqlLiteral(assistantRoomId)},${sqlLiteral(dates[1])},'available',1,1000);
insert into public.tours(id,business_id,category_id,title,slug,description,location,price,duration,status)
values (${sqlLiteral(assistantTourId)},${sqlLiteral(businessId)},'30000000-0000-0000-0000-000000000001','QA Assistant Tour','qa-assistant-tour','Disposable schedule','QA Assistant Bay',500,'2h','active');
insert into public.tour_schedules(id,tour_id,date,time,capacity,booked_count,status)
values (${sqlLiteral(assistantScheduleId)},${sqlLiteral(assistantTourId)},${sqlLiteral(dates[0])},'10:00',4,1,'available');
commit;`);
await assistant.locator("details > summary").filter({hasText:"Подбор по датам"}).click();
const filter=assistant.locator("form[data-assistant-filter]");
await filter.locator('[name="location"]').fill("QA Assistant Bay");
await filter.locator('[name="start"]').fill(dates[0]);
await filter.locator('[name="end"]').fill(dates[2]);
await filter.locator('[name="guests"]').fill("2");
await filter.locator('[name="budget"]').fill("2200");
await filter.getByRole("button",{name:"Подбор по датам",exact:true}).click();
await assistant.locator("[data-assistant-estimate]").getByText("Расчёт по выбранным датам, сом: 2200",{exact:true}).waitFor({timeout:15000});
await filter.locator('[name="budget"]').fill("2199");
await filter.getByRole("button",{name:"Подбор по датам",exact:true}).click();
await assistant.getByText("Подходящих предложений в проверенной части каталога нет.",{exact:true}).waitFor({timeout:15000});
await filter.locator('[name="budget"]').fill("3000");
await filter.locator('[name="end"]').fill(dates[3]);
await filter.getByRole("button",{name:"Подбор по датам",exact:true}).click();
await assistant.getByText("Подходящих предложений в проверенной части каталога нет.",{exact:true}).waitFor({timeout:15000});
await filter.locator("select").selectOption("tour");
await filter.locator('[name="budget"]').fill("1000");
await filter.getByRole("button",{name:"Подбор по датам",exact:true}).click();
await assistant.locator("[data-assistant-estimate]").getByText("Расчёт по выбранным датам, сом: 1000",{exact:true}).waitFor({timeout:15000});
await filter.locator('[name="guests"]').fill("4");
await filter.locator('[name="budget"]').fill("3000");
await filter.getByRole("button",{name:"Подбор по датам",exact:true}).click();
await assistant.getByText("Подходящих предложений в проверенной части каталога нет.",{exact:true}).waitFor({timeout:15000});
console.log("Assistant availability browser: nightly override, budget boundary, missing night, tour capacity: PASS");
await superPage.getByRole("button",{name:"Закрыть",exact:true}).first().click();
const guestAssistantContext=await browser.newContext();
const guestAssistantPage=await guestAssistantContext.newPage();
await guestAssistantPage.goto(appBaseUrl+"/",{waitUntil:"domcontentloaded"});
assertEqual(await guestAssistantPage.getByRole("button",{name:"Открыть помощника",exact:true}).count(),0,"Guest has staff preview");
await guestAssistantContext.close();
console.log("Assistant browser: RU/KY/EN public KB, private/draft exclusion, payment handoff, guest denied: PASS");

const supportContext = await browser.newContext();
const supportPage = await supportContext.newPage();
await loginBrowser(supportPage, "supportAdmin", "/admin/catalog/products");
await supportPage.getByText("QA Browser Publish Product", { exact: true }).waitFor({ timeout: 10000 });
assertEqual(await supportPage.locator('[data-testid="admin-catalog-governance-actions"]').count(), 0, "Support admin has no governance action panel");
await supportPage.goto(`${appBaseUrl}/admin/catalog/categories`, { waitUntil: "domcontentloaded" });
assertEqual(await supportPage.getByTestId("admin-category-create-form").count(), 0, "Support admin has no category create form");
console.log("Support-admin governance browser remains read-only: PASS");

await superAdminApi.auth.signOut({ scope: "local" });
await supportAdminApi.auth.signOut({ scope: "local" });
await clientApi.auth.signOut({ scope: "local" });
await superContext.close();
await supportContext.close();
await browser.close();

console.log("KÖL local Admin catalog governance browser/RPC/DB runtime: PASS");
