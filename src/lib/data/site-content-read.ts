import "server-only";
import { connection } from "next/server";
import { getServerSupabaseConfig } from "@/lib/supabase/types";

import { isSupabaseMode } from "@/lib/data/data-source";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type SiteLocale = "ru" | "ky" | "en";
export type PublishedSiteText = { value: string; source: "database" | "fallback" };
export type PublicAd = {
  id: string; slot_code: string; title_ru: string; title_ky: string | null;
  title_en: string | null; image_path: string | null; link_url: string | null;
  disclosure_label: string;
};
export type PublicPromotion = {
  id: string; target_type: "stay" | "tour"; target_id: string;
  position: number; label: "none" | "recommended" | "ad";
};
export type PublicGuestRating = {
  target_type: string; target_id: string; guest_rating: number; review_count: number;
};

const keyPattern = /^[a-z0-9_.-]{3,80}$/;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const slots = new Set(["top_strip", "home_between", "catalog_inline", "detail_side", "cart_banner"]);

export async function getPublishedSiteText(
  key: string, locale: SiteLocale, fallback: string
): Promise<PublishedSiteText> {
  const unavailable: PublishedSiteText = {value:fallback,source:"fallback"};
  if (!isSupabaseMode() || !keyPattern.test(key) || !["ru","ky","en"].includes(locale)) return unavailable;
  try {
    const client = await createSupabaseServerClient();
    if (!client) return unavailable;
    const { data, error } = await client.from("site_content").select("value")
      .eq("content_key",key).eq("locale",locale).eq("status","published").maybeSingle();
    if (error || typeof data?.value!=="string") return unavailable;
    return {value:data.value,source:"database"};
  } catch { return unavailable; }
}

function safeAdUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\") && !/[\u0000-\u001f]/.test(value)) return value;
  try {
    const url = new URL(value);
    return url.protocol==="https:" && !!url.hostname && !url.username && !url.password ? url.toString() : null;
  } catch {return null;}
}

export async function getActiveAdSlot(slot: string): Promise<PublicAd | null> {
  if (!isSupabaseMode() || !slots.has(slot)) return null;
  // A campaign is time-dependent, so never prerender this read at build time.
  await connection();
  const diagnostic = (reason: string) => {
    if (process.env.KOL_DEPLOYMENT_ENV === "staging") console.warn("KOL ad public read", slot, reason);
  };
  try {
    // Use the same public REST endpoint as anonymous QA. Do not inherit editor
    // cookies or privileged credentials; the existing RLS remains authoritative.
    const config = getServerSupabaseConfig();
    if (!config.url || !config.publicKey) { diagnostic("missing public configuration"); return null; }
    const headers: Record<string,string> = { apikey: config.publicKey, Accept: "application/json" };
    if (config.publicKey.startsWith("eyJ")) headers.Authorization = "Bearer " + config.publicKey;
    const rows = async (table: string, query: Record<string,string>) => {
      const url = new URL("/rest/v1/" + table, config.url);
      url.search = new URLSearchParams(query).toString();
      const response = await fetch(url, { headers, cache: "no-store" });
      if (!response.ok) { diagnostic(table + " HTTP " + response.status); return []; }
      const data: unknown = await response.json();
      return Array.isArray(data) ? data : [];
    };
    const enabled = await rows("site_ad_slots", {select:"code",code:"eq."+slot,is_active:"eq.true",limit:"1"});
    if (enabled[0]?.code !== slot) { diagnostic("slot disabled or absent"); return null; }
    const now = new Date().toISOString();
    const data = (await rows("site_ad_campaigns", {
      select:"id,slot_code,title_ru,title_ky,title_en,image_path,link_url,disclosure_label",
      slot_code:"eq."+slot,status:"eq.active",starts_at:"lte."+now,ends_at:"gt."+now,
      order:"priority.asc,id.asc",limit:"1"
    }))[0];
    if (!data) { diagnostic("no eligible campaign"); return null; }
    if (data.slot_code!==slot || typeof data.id!=="string" ||
        !uuidPattern.test(data.id) || typeof data.title_ru!=="string" || !data.title_ru.trim()) {
      diagnostic("invalid public row"); return null;
    }
    const link=safeAdUrl(data.link_url);
    if (data.link_url!==null && !link) { diagnostic("invalid campaign link"); return null; }
    const image=typeof data.image_path==="string" &&
      /^\/media\/kol\/[a-zA-Z0-9_/-]+\.(?:png|jpe?g|webp)$/i.test(data.image_path)
      ? data.image_path : null;
    return {id:data.id,slot_code:slot,title_ru:data.title_ru,
      title_ky:typeof data.title_ky==="string"?data.title_ky:null,
      title_en:typeof data.title_en==="string"?data.title_en:null,
      image_path:image,link_url:link,disclosure_label:"Реклама"};
  } catch (error) {
    diagnostic(error instanceof Error ? error.name : "unexpected error");
    return null;
  }
}

export async function getActivePromotions(type: "stay"|"tour"): Promise<PublicPromotion[]> {
  if (!isSupabaseMode() || !["stay","tour"].includes(type)) return [];
  try {
    const client=await createSupabaseServerClient();
    if(!client)return [];
    const {data,error}=await client.from("listing_promotions")
      .select("id,target_type,target_id,position,label")
      .eq("target_type",type).eq("is_active",true)
      .order("position",{ascending:true}).limit(100);
    if(error||!Array.isArray(data))return [];
    return data.filter((v):v is PublicPromotion=>v.target_type===type&&
      typeof v.target_id==="string"&&uuidPattern.test(v.target_id)&&
      Number.isInteger(v.position)&&v.position>=1&&v.position<=50&&
      ["none","recommended","ad"].includes(v.label));
  }catch{return [];}
}

export async function getVerifiedGuestRatings(type:"stay"|"tour", ids:string[]):Promise<PublicGuestRating[]>{
  if(!isSupabaseMode()||ids.length===0||ids.length>100||ids.some(x=>!uuidPattern.test(x)))return [];
  try {
    const client=await createSupabaseServerClient();if(!client)return [];
    const {data,error}=await client.from("public_listing_ratings")
      .select("target_type,target_id,guest_rating,review_count")
      .eq("target_type",type).in("target_id",ids);
    if(error||!Array.isArray(data))return [];
    const safe=new Set(ids);
    return data.filter((v):v is PublicGuestRating=>v.target_type===type&&safe.has(v.target_id)&&
       typeof v.guest_rating==="number"&&Number.isFinite(v.guest_rating)&&
       typeof v.review_count==="number"&&Number.isInteger(v.review_count)&&v.review_count>0);
  }catch{return [];}
}

/** One scoped public read; only published, explicitly requested text blocks. */
export async function getPublishedSiteTextBlocks(keys: readonly string[]): Promise<Record<string, Partial<Record<SiteLocale, string>>>> {
  const result: Record<string, Partial<Record<SiteLocale, string>>> = {};
  if (!isSupabaseMode() || !keys.length || keys.length > 30 || keys.some(key => !keyPattern.test(key))) return result;
  try {
    const client = await createSupabaseServerClient();
    if (!client) return result;
    const { data, error } = await client.from("site_content").select("content_key,locale,value")
      .eq("status", "published").in("content_key", [...keys]).in("locale", ["ru","ky","en"]);
    if (error || !Array.isArray(data)) return result;
    for (const row of data) {
      if (!keys.includes(row.content_key) || !["ru","ky","en"].includes(row.locale) ||
          typeof row.value !== "string" || !row.value.trim() || row.value.length > 2000) continue;
      (result[row.content_key] ??= {})[row.locale as SiteLocale] = row.value;
    }
    return result;
  } catch { return {}; }
}
