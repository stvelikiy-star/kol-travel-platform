import type { ReactNode } from "react";
import { displayOrderStatus, displayBookingStatus, displayBusinessStatus, displayOrderType } from "@/lib/i18n/status-labels";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { Badge, type BadgeVariant } from "@/components/ui/Badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { getAdminBookingsReadResult } from "@/lib/data/admin-bookings-read";
import { getAdminDeliveryReadResult } from "@/lib/data/admin-delivery-read";
import { getAdminPartnersReadResult } from "@/lib/data/admin-partners-read";

const quickActions = [
  { label: "Заказы", href: "/admin/orders" },
  { label: "Бронирования", href: "/admin/bookings" },
  { label: "Доставки", href: "/admin/delivery" },
  { label: "Партнёры и каталог", href: "/admin/catalog" },
  { label: "Модерация", href: "/admin/moderation" },
  { label: "Финансы", href: "/admin/finance" },
  { label: "Поддержка", href: "/admin/support" },
  { label: "AI-диспетчер", href: "/admin/ai-dispatcher" }
];

export default async function AdminDashboardPage() {
  const [ordersRead, bookingsRead, partnersRead] = await Promise.all([
    getAdminDeliveryReadResult(),
    getAdminBookingsReadResult(),
    getAdminPartnersReadResult()
  ]);
  const orders = ordersRead.orders;
  const bookings = bookingsRead.bookings;
  const partners = partnersRead.partners;
  const activeOrders = orders.filter((order) => !["completed", "cancelled", "rejected"].includes(order.status)).length;
  const activeBookings = bookings.filter((booking) => !["completed", "cancelled", "rejected", "no_show"].includes(booking.status)).length;
  const orderAttention = orders.filter((order) => ["cancelled", "rejected"].includes(order.status) || order.paymentStatus === "failed").length;
  const bookingAttention = bookings.filter((booking) => ["pending", "cancelled", "rejected", "no_show"].includes(booking.status)).length;
  const unavailable = [
    { result: ordersRead, label: "Заказы недоступны." },
    { result: bookingsRead, label: "Брони недоступны." },
    { result: partnersRead, label: "Партнёры недоступны." }
  ].filter(({ result }) => !result.ok && result.code !== "empty_result");
  const readFailures = unavailable.length;
  const attention = orderAttention + bookingAttention + readFailures;

  return (
    <AdminLayout status={attention > 0 ? "attention" : "stable"}>
      <Card className="overflow-hidden">
        <div className="bg-linear-to-br from-slate-900 via-primary to-accent p-6 text-white">
          <Badge className="border-white/30 bg-white text-primary">KÖL · Операционный центр</Badge>
          <h2 className="mt-4 text-2xl font-semibold leading-tight sm:text-3xl">Обзор</h2>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-white/85">
            Заказы, бронирования, партнёры и доставка.
          </p>
        </div>
      </Card>

      {readFailures > 0 ? (
        <Card className="border-warning/40 bg-warning/10"><CardContent className="space-y-1 p-4 text-sm font-medium" role="status">{unavailable.map(({ label }) => <p key={label}>{label}</p>)}</CardContent></Card>
      ) : null}

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard label="Активные заказы" value={ordersRead.ok || ordersRead.code === "empty_result" ? activeOrders : "—"} tone="info" />
        <StatCard label="Активные брони" value={bookingsRead.ok || bookingsRead.code === "empty_result" ? activeBookings : "—"} tone="success" />
        <StatCard label="Партнёры" value={partnersRead.ok || partnersRead.code === "empty_result" ? partners.length : "—"} tone="info" />
        <StatCard label="Проблемы заказов" value={ordersRead.ok || ordersRead.code === "empty_result" ? orderAttention : "—"} tone={orderAttention > 0 ? "danger" : "success"} />
        <StatCard label="Брони требуют внимания" value={bookingsRead.ok || bookingsRead.code === "empty_result" ? bookingAttention : "—"} tone={bookingAttention > 0 ? "warning" : "success"} />
      </section>

      <Card>
        <CardHeader><CardTitle>Быстрый доступ</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {quickActions.map((action, index) => <ActionLink href={action.href} key={action.href} variant={index < 2 ? "primary" : "outline"}>{action.label}</ActionLink>)}
        </CardContent>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Последние заказы</CardTitle><CardDescription>Еда и магазин в одной оперативной ленте.</CardDescription></CardHeader>
            <CardContent className="grid gap-3">
              {orders.slice(0, 4).map((order) => (
                <div className="rounded-lg border border-border bg-background p-4" key={order.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div><p className="font-semibold">{order.type === "food" ? "Заказ еды" : "Заказ магазина"}</p><p className="text-sm text-muted">{order.partnerTitle ?? order.businessId}</p></div>
                    <div className="flex flex-wrap gap-2"><Badge variant={order.status === "completed" ? "success" : ["cancelled", "rejected"].includes(order.status) ? "danger" : "info"}>{displayOrderStatus(order.status)}</Badge><Badge variant="muted">{order.total} KGS</Badge></div>
                  </div>
                </div>
              ))}
              {!orders.length ? <EmptyRow text={ordersRead.ok || ordersRead.code === "empty_result" ? "Заказов пока нет." : "Заказы недоступны."} /> : null}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Последние бронирования</CardTitle><CardDescription>Жильё и туры в одной ленте контроля.</CardDescription></CardHeader>
            <CardContent className="grid gap-3">
              {bookings.slice(0, 4).map((booking) => (
                <div className="rounded-lg border border-border bg-background p-4" key={booking.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div><p className="font-semibold">{booking.title}</p><p className="text-sm text-muted">{booking.startDate}{booking.endDate ? ` — ${booking.endDate}` : ""}</p></div>
                    <div className="flex flex-wrap gap-2"><Badge variant={booking.status === "confirmed" ? "success" : booking.status === "pending" ? "warning" : ["cancelled", "rejected", "no_show"].includes(booking.status) ? "danger" : "muted"}>{displayBookingStatus(booking.status)}</Badge><Badge variant="muted">{booking.total} {booking.currency}</Badge></div>
                  </div>
                </div>
              ))}
              {!bookings.length ? <EmptyRow text={bookingsRead.ok || bookingsRead.code === "empty_result" ? "Бронирований пока нет." : "Брони недоступны."} /> : null}
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-6">
          <Card>
            <CardHeader><CardTitle>Партнёры</CardTitle><CardDescription>Текущее состояние подключённых бизнесов.</CardDescription></CardHeader>
            <CardContent className="grid gap-3">
              {partners.slice(0, 5).map((partner) => (
                <div className="rounded-lg border border-border bg-background p-3" key={partner.id}>
                  <div className="flex items-start justify-between gap-3"><div><p className="font-semibold">{partner.title}</p><p className="text-xs text-muted">{displayOrderType(partner.type)} · {partner.location}</p></div><Badge variant={partner.businessStatus === "online" ? "success" : partner.businessStatus === "paused" ? "warning" : "muted"}>{displayBusinessStatus(partner.businessStatus)}</Badge></div>
                </div>
              ))}
              {!partners.length ? <EmptyRow text={partnersRead.ok || partnersRead.code === "empty_result" ? "Партнёров пока нет." : "Партнёры недоступны."} /> : null}
            </CardContent>
          </Card>

          <Card className={attention > 0 ? "border-warning/40 bg-warning/10" : "border-border bg-surface"}>
            <CardHeader><CardTitle>Требует внимания</CardTitle></CardHeader>
            <CardContent className="grid gap-2"><Rule>Проблемы заказов: {orderAttention}</Rule><Rule>Брони требуют внимания: {bookingAttention}</Rule>{unavailable.map(({ label }) => <Rule key={label}>{label}</Rule>)}</CardContent>
          </Card>
        </aside>
      </div>

      <section className="grid gap-6 lg:grid-cols-2">
        <Card><CardHeader><CardTitle>AI-диспетчер</CardTitle><CardDescription>Помогает команде быстрее замечать отклонения, расставлять приоритеты и выбирать следующий шаг.</CardDescription></CardHeader><CardContent className="grid gap-3"><Rule>Подсвечивает ситуации, требующие внимания.</Rule><Rule>Рекомендует действие, но не меняет финансовые статусы.</Rule><Rule>Работает только с подтверждёнными данными платформы.</Rule></CardContent></Card>
        <Card><CardHeader><CardTitle>Контроль бизнеса</CardTitle><CardDescription>Критические процессы разделены и защищены.</CardDescription></CardHeader><CardContent className="grid gap-3"><Rule>Каждая рабочая роль видит только разрешённый контур.</Rule><Rule>Платёжный статус не зависит от статуса доставки.</Rule><Rule>Критические изменения проходят серверную проверку прав.</Rule></CardContent></Card>
      </section>
    </AdminLayout>
  );
}

function StatCard({ label, tone, value }: { label: string; tone: BadgeVariant; value: number | string }) {
  return <Card><CardContent className="space-y-3 p-5"><p className="text-sm font-medium text-muted">{label}</p><p className={value === "—" ? "text-3xl font-semibold text-muted" : tone === "danger" ? "text-3xl font-semibold text-danger" : tone === "warning" ? "text-3xl font-semibold text-warning" : "text-3xl font-semibold text-primary"}>{value}</p></CardContent></Card>;
}
function Rule({ children }: { children: ReactNode }) { return <div className="rounded-md border border-border bg-surface p-3 text-sm font-medium">{children}</div>; }
function EmptyRow({ text }: { text: string }) { return <div className="rounded-md border border-dashed border-border bg-background p-4 text-sm text-muted">{text}</div>; }
function ActionLink({ children, href, variant = "primary" }: { children: ReactNode; href: string; variant?: "primary" | "outline" }) {
  return <a className={variant === "primary" ? "inline-flex min-h-11 items-center justify-center rounded-md border border-primary bg-primary px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:opacity-90" : "inline-flex min-h-11 items-center justify-center rounded-md border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground shadow-xs transition hover:border-primary hover:text-primary"} href={href}>{children}</a>;
}
