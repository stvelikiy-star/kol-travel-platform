import Link from "next/link";
import { displayBusinessStatus, displayOrderType } from "@/lib/i18n/status-labels";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { getAdminBookingsReadResult } from "@/lib/data/admin-bookings-read";
import { getAdminDeliveryReadResult } from "@/lib/data/admin-delivery-read";
import { getAdminPartnersReadResult } from "@/lib/data/admin-partners-read";

export default async function AdminPartnersPage() {
  const [partnersRead, ordersRead, bookingsRead] = await Promise.all([
    getAdminPartnersReadResult(),
    getAdminDeliveryReadResult(),
    getAdminBookingsReadResult()
  ]);
  const partners = partnersRead.partners;
  const orders = ordersRead.orders;
  const bookings = bookingsRead.bookings;
  const active = partners.filter((partner) => partner.businessStatus === "online").length;
  const review = partners.filter((partner) => partner.status === "pending").length;
  const stopped = partners.filter((partner) => partner.businessStatus !== "online" || ["suspended", "rejected", "archived"].includes(partner.status)).length;
  const unavailable = [
    { result: partnersRead, label: "Партнёры недоступны." },
    { result: ordersRead, label: "Заказы недоступны." },
    { result: bookingsRead, label: "Брони недоступны." }
  ].filter(({ result }) => !result.ok && result.code !== "empty_result");
  const readFailures = unavailable.length;

  return (
    <AdminLayout status={review > 0 || stopped > 0 || readFailures > 0 ? "attention" : "stable"}>
      <PageHero title="Партнёры" description="Статус, заказы и бронирования партнёров." />

      {readFailures > 0 ? (
        <Card className="border-warning/40 bg-warning/10"><CardContent className="space-y-1 p-4 text-sm font-medium" role="status">{unavailable.map(({ label }) => <p key={label}>{label}</p>)}</CardContent></Card>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Link href="/admin/partner-applications" className="rounded-md border border-primary px-4 py-2 text-sm font-semibold text-primary">
          Заявки на подключение партнёров →
        </Link>
        <Link href="/admin/support" className="rounded-md border border-border px-4 py-2 text-sm font-semibold">
          Очередь обращений
        </Link>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Всего партнёров" value={partnersRead.ok || partnersRead.code === "empty_result" ? partners.length : "—"} tone="info" />
        <StatCard label="Онлайн" value={partnersRead.ok || partnersRead.code === "empty_result" ? active : "—"} tone="success" />
        <StatCard label="На проверке" value={partnersRead.ok || partnersRead.code === "empty_result" ? review : "—"} tone={review > 0 ? "warning" : "success"} />
        <StatCard label="Не активны" value={partnersRead.ok || partnersRead.code === "empty_result" ? stopped : "—"} tone={stopped > 0 ? "warning" : "success"} />
      </section>

      <section className="grid gap-4">
        {partners.map((partner) => {
          const partnerOrders = orders.filter((order) => order.businessId === partner.id).length;
          const partnerBookings = bookings.filter((booking) => booking.businessId === partner.id).length;
          return (
            <Card key={partner.id}>
              <CardHeader>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div><CardTitle>{partner.title}</CardTitle><CardDescription>{displayOrderType(partner.type)} · {partner.location}</CardDescription></div>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant={partner.status === "approved" ? "success" : partner.status === "pending" ? "warning" : "danger"}>{displayBusinessStatus(partner.status)}</Badge>
                    <Badge variant={partner.businessStatus === "online" ? "success" : partner.businessStatus === "paused" ? "warning" : "muted"}>{displayBusinessStatus(partner.businessStatus)}</Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="grid gap-3 md:grid-cols-4">
                <Info label="Рейтинг" value={`${partner.rating}`} />
                <Info label="Заказы" value={ordersRead.ok || ordersRead.code === "empty_result" ? `${partnerOrders}` : "—"} />
                <Info label="Брони" value={bookingsRead.ok || bookingsRead.code === "empty_result" ? `${partnerBookings}` : "—"} />
                <Info label="Режим работы" value={displayBusinessStatus(partner.businessStatus)} />
              </CardContent>
            </Card>
          );
        })}
        {!partners.length ? <EmptyRow text={partnersRead.ok || partnersRead.code === "empty_result" ? "Партнёров пока нет." : "Партнёры временно недоступны."} /> : null}
      </section>

      <Card className="border-primary/20 bg-lake-light">
        <CardHeader><CardTitle>Правила управления партнёрами</CardTitle><CardDescription>Приостановка, модерация и другие значимые изменения выполняются только через отдельные серверные процессы с проверкой прав и журналом изменений.</CardDescription></CardHeader>
        <CardContent className="grid gap-2">
          <Rule>Остановка партнёра не должна автоматически отменять уже принятые заказы и бронирования.</Rule>
          <Rule>Каталог, модерация и операционные данные имеют раздельные права доступа.</Rule>
          <Rule>Категории с дополнительными требованиями законодательства не входят в текущий запуск.</Rule>
        </CardContent>
      </Card>
    </AdminLayout>
  );
}

function PageHero({ description, title }: { description: string; title: string }) {
  return <Card className="overflow-hidden"><div className="bg-linear-to-br from-slate-900 via-primary to-accent p-6 text-white"><Badge className="border-white/30 bg-white text-primary">KÖL · Управление партнёрами</Badge><h2 className="mt-4 text-2xl font-semibold leading-tight sm:text-3xl">{title}</h2><p className="mt-3 max-w-3xl text-sm leading-6 text-white/85">{description}</p></div></Card>;
}
function StatCard({ label, tone, value }: { label: string; tone: BadgeVariant; value: string | number }) {
  return <Card><CardContent className="space-y-3 p-5"><p className="text-sm font-medium text-muted">{label}</p><p className={value === "—" ? "text-3xl font-semibold text-muted" : tone === "warning" ? "text-3xl font-semibold text-warning" : "text-3xl font-semibold text-primary"}>{value}</p></CardContent></Card>;
}
function Info({ label, value }: { label: string; value: string }) {
  return <div className="rounded-md border border-border bg-background p-3"><p className="text-xs font-medium text-muted">{label}</p><p className="mt-1 break-all font-semibold text-foreground">{value}</p></div>;
}
function Rule({ children }: { children: React.ReactNode }) {
  return <div className="rounded-md border border-border bg-background p-3 text-sm font-medium">{children}</div>;
}
function EmptyRow({ text }: { text: string }) {
  return <div className="rounded-md border border-dashed border-border bg-background p-4 text-sm text-muted">{text}</div>;
}
