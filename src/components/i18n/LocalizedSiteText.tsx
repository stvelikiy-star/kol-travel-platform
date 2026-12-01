import type { SiteLocale } from "@/lib/data/site-content-read";

/** Published editorial copy is authoritative and must never be fragment-translated.
 * Missing languages retain the existing, reviewed interface fallback.
 * CSS follows the existing LanguageRuntime document locale, including navigation.
 */
export function LocalizedSiteText({values, fallback}: {values?: Partial<Record<SiteLocale,string>>; fallback:string}) {
  const locales: SiteLocale[] = ["ru","ky","en"];
  if (!values || !locales.some(locale => values[locale])) return <>{fallback}</>;
  const missing = locales.filter(locale => !values[locale]);
  return <>
    {locales.map(locale => values[locale] ? <span key={locale} className="kol-editor-copy" data-kol-editor-locale={locale} translate="no">{values[locale]}</span> : null)}
    {missing.length ? <span className="kol-editor-copy" data-kol-editor-locale={missing.join(" ")}>{fallback}</span> : null}
  </>;
}
