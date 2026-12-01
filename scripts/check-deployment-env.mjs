import {supabaseProjectMismatch} from "../src/lib/deployment-project.ts";

function present(value) {
  return typeof value === "string" && value.trim().length > 0;
}

function detectEnvironment() {
  // VERCEL_ENV is platform-provided and must win for real production. A manual
  // KOL_DEPLOYMENT_ENV override cannot downgrade production safety checks.
  if (process.env.VERCEL_ENV === "production" || process.env.VERCEL_ENV === "preview") return process.env.VERCEL_ENV;
  if (process.env.KOL_DEPLOYMENT_ENV) return process.env.KOL_DEPLOYMENT_ENV;
  if (process.env.VERCEL_ENV) return process.env.VERCEL_ENV;
  return "development";
}

// The reviewed cloud canary is source-approved, but the runtime still requires
// KOL_PRODUCTION_RUNTIME_READY=true and a Production-only service secret.
const productionRuntimeImplementationReady = true;
const environment = detectEnvironment();
const dataSourceMode = process.env.DATA_SOURCE_MODE || "mock";
const alcoholEnabled = process.env.ALCOHOL_MODULE_ENABLED === "true";
const demoAccessEnabled = process.env.KOL_DEMO_ACCESS === "true";
const productionRuntimeRequested = process.env.KOL_PRODUCTION_RUNTIME_READY === "true";
const productionRuntimeReady = productionRuntimeImplementationReady && productionRuntimeRequested;
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
const publicKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  process.env.SUPABASE_ANON_KEY;

const isProduction = environment === "production";
const isSupabase = dataSourceMode === "supabase";
const errors = [];
const warnings = [];
const intakeHmac = process.env.KOL_INTAKE_IP_HMAC_KEY;
const independentHmacValid = typeof intakeHmac === "string" &&
  Buffer.byteLength(intakeHmac, "utf8") >= 32 &&
  intakeHmac === intakeHmac.trim() && !/\s/.test(intakeHmac);

for (const key of Object.keys(process.env)) {
  if (key.startsWith("NEXT_PUBLIC_") && /SERVICE.*ROLE|SECRET|PRIVATE/i.test(key)) {
    errors.push(`Unsafe public secret-like environment key: ${key}`);
  }
}

if (!["mock", "supabase"].includes(dataSourceMode)) {
  errors.push("DATA_SOURCE_MODE must be mock or supabase.");
}

if (isProduction && demoAccessEnabled) {
  errors.push("KOL_DEMO_ACCESS must be false in production.");
}

if (alcoholEnabled) {
  errors.push("ALCOHOL_MODULE_ENABLED must remain false until legal/product approval.");
}

if (isSupabase && (!present(supabaseUrl) || !present(publicKey))) {
  errors.push("Supabase mode requires NEXT_PUBLIC_SUPABASE_URL and a publishable/anon public key.");
}

if (isSupabase && supabaseProjectMismatch(environment,process.env)) {
  errors.push("Supabase project does not match the approved environment.");
}

if (isProduction && !isSupabase) {
  errors.push("Production must use DATA_SOURCE_MODE=supabase; mock production is forbidden.");
}

if (isProduction && !present(process.env.SUPABASE_SERVICE_ROLE_KEY)) {
  errors.push("Production requires a server-only Supabase secret key.");
}
if (isProduction && !independentHmacValid) {
  errors.push("Production requires KOL_INTAKE_IP_HMAC_KEY with at least 32 non-whitespace UTF-8 bytes.");
}
if (intakeHmac !== undefined && !independentHmacValid) {
  errors.push("Configured KOL_INTAKE_IP_HMAC_KEY is missing strength or non-whitespace requirement.");
}
if (intakeHmac && process.env.SUPABASE_SERVICE_ROLE_KEY && intakeHmac === process.env.SUPABASE_SERVICE_ROLE_KEY) {
  errors.push("Intake HMAC key must not equal the Supabase service-role key.");
}

if (isProduction && !productionRuntimeReady) {
  errors.push("Production is blocked until source implementation readiness and KOL_PRODUCTION_RUNTIME_READY=true are both approved after the release audit.");
}

if (!isProduction && dataSourceMode === "mock") {
  warnings.push("Preview/development is running intentionally in mock mode.");
}

if (isSupabase) {
  warnings.push("Offline preflight cannot prove project ownership of an opaque API key; verify key ownership separately.");
}

if (!isProduction && productionRuntimeRequested) {
  warnings.push("KOL_PRODUCTION_RUNTIME_READY is ignored outside production and does not override source readiness.");
}

console.log(`KÖL deployment environment: ${environment}`);
console.log(`DATA_SOURCE_MODE: ${dataSourceMode}`);
console.log(`Supabase public config: ${present(supabaseUrl) && present(publicKey) ? "present" : "missing"}`);
console.log(`Production implementation gate: ${productionRuntimeImplementationReady ? "approved" : "blocked"}`);
console.log(`Production runtime gate: ${productionRuntimeReady ? "enabled" : "blocked"}`);
console.log(`Alcohol module: ${alcoholEnabled ? "UNSAFE_ENABLED" : "disabled"}`);
console.log(`Demo access: ${demoAccessEnabled ? "enabled" : "disabled"}`);
console.log(`Service-role secret: ${present(process.env.SUPABASE_SERVICE_ROLE_KEY) ? "present server-side" : "not present"}`);

for (const warning of warnings) console.warn(`WARN: ${warning}`);
for (const error of errors) console.error(`ERROR: ${error}`);

if (errors.length > 0) {
  process.exitCode = 1;
} else {
  console.log("Deployment environment preflight: PASS");
}

console.log("No secret values were printed.");
