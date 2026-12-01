"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requirePartner } from "@/lib/auth/roles";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const uuid = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;
export async function partnerRoomWriteAction(form: FormData): Promise<never> {
  const stayId = String(form.get("stayId") ?? "");
  const roomId = String(form.get("roomId") ?? "");
  const action = String(form.get("action") ?? "");
  const requestId = String(form.get("requestId") ?? "");
  const returnTo = uuid.test(stayId) ? `/partner/catalog/stays/${stayId}` : "/partner/catalog/stays";
  const finish = (ok: boolean): never => redirect(`${returnTo}?roomWrite=${ok ? "success" : "error"}`);
  if (!uuid.test(stayId) || !["create", "update", "submit"].includes(action) ||
      (action === "create" ? roomId !== "" : !uuid.test(roomId)) ||
      requestId.length < 8 || requestId.length > 128) return finish(false);
  const title = String(form.get("title") ?? "").trim();
  const capacity = Number(form.get("capacity"));
  const rawPrice = String(form.get("price") ?? "").trim();
  const price = Number(rawPrice);
  if (action !== "submit" && (title.length < 2 || title.length > 160 ||
      !Number.isInteger(capacity) || capacity < 1 || capacity > 1000 ||
      !/^\d+(\.\d{1,2})?$/.test(rawPrice) || !Number.isFinite(price) || price <= 0 || price > 10000000)) return finish(false);
  const identity = await requirePartner();
  if (!identity.ok || !identity.data.partnerId || !["partner_owner","partner_manager"].includes(identity.data.role)) return finish(false);
  const supabase = await createSupabaseServerClient();
  if (!supabase) return finish(false);
  const { data, error } = await supabase.rpc("partner_room_write_atomic", {
    p_stay_id: stayId, p_room_id: action === "create" ? null : roomId,
    p_action: action, p_request_id: requestId,
    p_title: action === "submit" ? null : title,
    p_capacity: action === "submit" ? null : capacity,
    p_price: action === "submit" ? null : price
  });
  if (error || !data || typeof data !== "object" || Array.isArray(data) ||
      (data as Record<string, unknown>).ok !== true) return finish(false);
  revalidatePath(returnTo);
  revalidatePath("/partner/availability/rooms");
  revalidatePath("/admin/catalog/rooms");
  return finish(true);
}
