import type { Metadata } from "next";
import { CartProvider } from "@/components/cart/CartRuntime";
import { LanguageRuntime } from "@/components/i18n/LanguageRuntime";
import { KolAmbientBackground } from "@/components/visual/KolAmbientBackground";
import { MediaResilienceRuntime } from "@/components/visual/MediaResilienceRuntime";
import { KolVisitorAssistant } from "@/components/visitor/KolVisitorAssistant";
import { isAssistantStaffSearchEnabled,isAssistantClientSearchEnabled } from "@/lib/assistant/preview-gate";
import {isAssistantModelConfigured} from "@/lib/assistant/model-retrieval";
import { requireRole } from "@/lib/auth/roles";
import { getDataSourceMode } from "@/lib/data/data-source";
import "./globals.css";
import "./kol-redesign.css";

export const metadata: Metadata = {
  title: "KÖL — Иссык-Куль / Ысык-Көл · Платформа путешествий",
  description:
    "KÖL объединяет жильё, туры, доставку еды и товаров и рабочие кабинеты экосистемы Иссык-Куля."
};

export default async function RootLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  const staffEnabled=isAssistantStaffSearchEnabled(),clientEnabled=isAssistantClientSearchEnabled();
  const actor=staffEnabled||clientEnabled?await requireRole(["super_admin","content_manager","client"]):null;
  const staff=Boolean(staffEnabled&&actor?.ok&&actor.data.role!=="client");
  const client=Boolean(clientEnabled&&actor?.ok&&actor.data.role==="client");
  const showAssistant=staff||client;
  return (
    <html lang="ru" data-kol-data-source-mode={getDataSourceMode()}>
      <body id="top" className="pb-[calc(4.5rem+env(safe-area-inset-bottom))] sm:pb-24">
        <CartProvider>
          <div aria-hidden="true" className="kol-prog" />
          <KolAmbientBackground />
          <div className="relative z-1">{children}</div>
          <MediaResilienceRuntime />
          <LanguageRuntime />
          {showAssistant && <KolVisitorAssistant clientMode={client} modelConfigured={staff&&isAssistantModelConfigured()} />}
        </CartProvider>
      </body>
    </html>
  );
}
