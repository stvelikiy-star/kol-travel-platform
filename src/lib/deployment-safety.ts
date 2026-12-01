import { getDataSourceMode } from "@/lib/data/data-source";
import { getPublicSupabaseConfig } from "@/lib/supabase/types";
import {supabaseProjectMismatch} from "@/lib/deployment-project";

export type DeploymentEnvironment = "development" | "preview" | "production" | string;

export type DeploymentSafetyReason =
  | "alcohol_module_enabled"
  | "demo_access_enabled"
  | "production_requires_supabase"
  | "production_supabase_not_configured"
  | "production_service_key_missing"
  | "production_runtime_not_ready"
  | "supabase_environment_mismatch";

export type DeploymentSafetySnapshot = {
  environment: DeploymentEnvironment;
  production: boolean;
  dataSourceMode: "mock" | "supabase";
  supabaseConfigured: boolean;
  productionRuntimeReady: boolean;
  alcoholModuleEnabled: boolean;
  demoAccessEnabled: boolean;
  safe: boolean;
  reason?: DeploymentSafetyReason;
};

// Cloud canary was reviewed separately from release PR #172. Public DNS still
// targets the old host. KOL_PRODUCTION_RUNTIME_READY is an independent switch.
export const PRODUCTION_RUNTIME_IMPLEMENTATION_READY = true;

export function getDeploymentEnvironment(): DeploymentEnvironment {
  // Vercel's platform-provided production marker is authoritative. A manually
  // configured KOL_DEPLOYMENT_ENV must never be able to downgrade a real
  // production deployment to preview/development and bypass fail-closed gates.
  if (process.env.VERCEL_ENV === "production" || process.env.VERCEL_ENV === "preview") {
    return process.env.VERCEL_ENV;
  }

  return process.env.KOL_DEPLOYMENT_ENV ?? process.env.VERCEL_ENV ?? "development";
}

export function getDeploymentSafetySnapshot(): DeploymentSafetySnapshot {
  const environment = getDeploymentEnvironment();
  const production = environment === "production";
  const dataSourceMode = getDataSourceMode();
  const supabaseConfigured = getPublicSupabaseConfig().isConfigured;
  const productionRuntimeReady =
    PRODUCTION_RUNTIME_IMPLEMENTATION_READY &&
    process.env.KOL_PRODUCTION_RUNTIME_READY === "true";
  const alcoholModuleEnabled = process.env.ALCOHOL_MODULE_ENABLED === "true";
  const demoAccessEnabled = process.env.KOL_DEMO_ACCESS === "true";

  const snapshot = {
    environment,
    production,
    dataSourceMode,
    supabaseConfigured,
    productionRuntimeReady,
    alcoholModuleEnabled,
    demoAccessEnabled
  };

  if (production && demoAccessEnabled) {
    return { ...snapshot, safe: false, reason: "demo_access_enabled" };
  }

  if (alcoholModuleEnabled) {
    return { ...snapshot, safe: false, reason: "alcohol_module_enabled" };
  }

  if (production && dataSourceMode !== "supabase") {
    return { ...snapshot, safe: false, reason: "production_requires_supabase" };
  }

  if (production && !supabaseConfigured) {
    return { ...snapshot, safe: false, reason: "production_supabase_not_configured" };
  }

  if (dataSourceMode === "supabase" && supabaseProjectMismatch(environment,process.env)) {
    return { ...snapshot, safe: false, reason: "supabase_environment_mismatch" };
  }

  if (production && !process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()) {
    return { ...snapshot, safe: false, reason: "production_service_key_missing" };
  }

  // Supabase URL/key and an env flag are not proof that transactional RPCs,
  // RLS policy package, role profiles and all production adapters are ready.
  if (production && !productionRuntimeReady) {
    return { ...snapshot, safe: false, reason: "production_runtime_not_ready" };
  }

  return { ...snapshot, safe: true };
}
