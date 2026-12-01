import Image from "next/image";
import { getActiveAdSlot } from "@/lib/data/site-content-read";
import { LocalizedSiteText } from "@/components/i18n/LocalizedSiteText";

type Slot = "top_strip" | "home_between" | "catalog_inline" | "detail_side" | "cart_banner";

export async function PublicAdSlot({slot}: {slot: Slot}) {
  const ad = await getActiveAdSlot(slot);
  if (!ad) return null;
  const compact = slot === "top_strip";
  const title = {ru:ad.title_ru, ky:ad.title_ky?.trim() || ad.title_ru, en:ad.title_en?.trim() || ad.title_ru};
  const content = <>
    {!compact && ad.image_path && <Image unoptimized src={ad.image_path} alt="" width={720} height={240} className="max-h-52 w-full rounded-lg object-cover" />}
    <div className={compact ? "flex min-w-0 flex-wrap items-center gap-2" : "space-y-2"}>
      <span className="inline-block rounded border border-border px-2 py-1 text-xs font-semibold text-muted">
        <LocalizedSiteText values={{ru:"Реклама",ky:"Жарнама",en:"Advertisement"}} fallback="Реклама" />
      </span>
      <p className="min-w-0 break-words font-semibold text-foreground"><LocalizedSiteText values={title} fallback={ad.title_ru} /></p>
    </div>
  </>;
  return <aside data-ad-slot={slot} className={compact?"border-b border-border bg-surface px-4 py-2 text-sm":"my-4 space-y-3 rounded-xl border border-border bg-surface p-4 shadow-xs"}>
    {ad.link_url ? <a href={ad.link_url} rel="sponsored noopener noreferrer" className="block space-y-2 hover:underline">{content}</a> : content}
  </aside>;
}
