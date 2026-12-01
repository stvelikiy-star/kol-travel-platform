import Link from "next/link";
import { PartnerLayout } from "@/components/layout/PartnerLayout";
import { PartnerOrderActions } from "@/components/partner/PartnerOrderActions";
import { OrderStatusBadge, orderStatusConfig } from "@/components/status/OrderStatusBadge";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { getPartnerOrdersReadResult } from "@/lib/data/partner-orders-read";
import { displayDeliveryStatus, displayOrderStatus, displayOrderType, displayPaymentStatus } from "@/lib/i18n/status-labels";

export const dynamic = "force-dynamic";

type PartnerOrdersSearchParams = {
  partnerAction?: string | string[];
  action?: string | string[];
  code?: string | string[];
  status?: string | string[];
};

const orderFilters = [
  { key: "all", label: "Все", statuses: [] },
  { key: "new", label: "Новые", statuses: ["new", "pending"] },
  { key: "processing", label: "В работе", statuses: ["accepted", "accepted_by_partner", "preparing", "assembling"] },
  { key: "ready", label: "Готовы к выдаче", statuses: ["ready", "ready_for_pickup"] },
  { key: "delivering", label: "В доставке", statuses: ["delivering"] },
  { key: "completed", label: "Завершённые", statuses: ["completed"] },
  { key: "cancelled", label: "Отменённые", statuses: ["cancelled", "rejected"] }
];

function first(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function PartnerOrdersPage({ searchParams }: { searchParams?: Promise<PartnerOrdersSearchParams> }) {
  const resolvedSearchParams = await searchParams;
  const actionState = first(resolvedSearchParams?.partnerAction);
  const action = first(resolvedSearchParams?.action);
  const actionCode = first(resolvedSearchParams?.code);
  const readResult = await getPartnerOrdersReadResult();
  const orders = readResult.orders;
  const selectedFilter = orderFilters.find(filter => filter.key === first(resolvedSearchParams?.status)) ?? orderFilters[0];
  const visibleOrders = selectedFilter.key === "all" ? orders : orders.filter(order => selectedFilter.statuses.includes(order.status));
  const unavailable = !readResult.ok && readResult.code !== "empty_result";
  const newOrders = orders.filter((order) => ["new", "pending"].includes(order.status)).length;
  const inProgressOrders = orders.filter((order) => ["accepted", "accepted_by_partner", "preparing", "assembling"].includes(order.status)).length;
  const readyOrders = orders.filter((order) => ["ready", "ready_for_pickup"].includes(order.status)).length;
  const sourceLabel = readResult.source === "supabase" ? "Подтверждённые данные" : "Безопасное демо";

  return (
    <PartnerLayout>
      <Card className="overflow-hidden">
        <div className="bg-linear-to-br from-secondary via-primary to-accent p-6 text-white">
          <Badge className="border-white/30 bg-white text-primary">KÖL · Заказы партнёра</Badge>
          <h2 className="mt-4 text-2xl font-semibold leading-tight sm:text-3xl">Заказы партнёра</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/85">
            Заказы еды и магазина вашего бизнеса: приём, подготовка и выдача обрабатываются защищёнными серверными операциями.
          </p>
        </div>
      </Card>

      {actionState ? (
        <Card className={actionState === "success" ? "border-success/40 bg-success/10" : "border-danger/40 bg-danger/10"}>
          <CardContent className="p-4 text-sm font-medium leading-6 text-foreground" role="status">
            {actionState === "success"
              ? actionSuccessText(action)
              : `Действие отклонено безопасно${actionCode ? `: ${actionCode}` : "."}`}
          </CardContent>
        </Card>
      ) : null}

      <Card className={unavailable ? "border-danger/40 bg-danger/10" : "border-primary/20 bg-surface"}>
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
          <Badge variant={readResult.source === "supabase" ? "success" : "info"}>{sourceLabel}</Badge>
          <p className="max-w-3xl leading-6 text-muted">
            {unavailable
              ? "Заказы сейчас недоступны. KÖL не расширяет доступ на чужие данные и не подставляет выдуманные значения."
              : readResult.source === "supabase"
                ? "Загружены заказы и состав заказов только вашего бизнеса."
                : "Демонстрационный режим не использует реальные записи."}
          </p>
        </CardContent>
      </Card>

      <section className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Новые" value={unavailable ? "—" : newOrders} />
        <StatCard label="В работе" value={unavailable ? "—" : inProgressOrders} />
        <StatCard label="Готовы к выдаче" value={unavailable ? "—" : readyOrders} />
      </section>

      <Card className="border-warning/30 bg-warning/5">
        <CardHeader>
          <CardTitle>Граница ответственности</CardTitle>
          <CardDescription>
            Операции партнёра не создают доставку и не меняют статус оплаты. Назначение курьера допускается только для подтверждённой доставки. При самовывозе курьер не назначается.
          </CardDescription>
        </CardHeader>
      </Card>

      <Card>
        <CardHeader><CardTitle>Фильтры</CardTitle><CardDescription>Выберите статус заказа.</CardDescription></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {orderFilters.map(filter => (
            <Link key={filter.key} href={filter.key === "all" ? "/partner/orders" : `/partner/orders?status=${filter.key}`}
              aria-current={selectedFilter.key === filter.key ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-md border px-4 py-2 text-sm font-semibold ${selectedFilter.key === filter.key ? "border-primary bg-primary text-white" : "border-border bg-surface text-foreground"}`}>
              {filter.label}
            </Link>
          ))}
        </CardContent>
      </Card>
      <section className="grid gap-4">
        {visibleOrders.map((order) => (
          <Card key={order.id}>
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle>{order.type === "food" ? "Заказ еды" : "Заказ магазина"}</CardTitle>
                  <CardDescription>{order.id}</CardDescription>
                </div>
                <SafeOrderStatusBadge status={order.status} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                <Info label="ID бизнеса" value={order.businessId} />
                <Info label="Тип заказа" value={displayOrderType(order.type)} />
                <Info label="Статус оплаты" value={displayPaymentStatus(order.paymentStatus)} />
                <Info label="Итого" value={`${order.total} ${order.currency}`} />
                <Info label="Создан" value={new Date(order.createdAt).toLocaleString("ru-RU", { timeZone: "Asia/Bishkek" })} />
                <Info label="Статус доставки" value={order.deliveryStatus ? displayDeliveryStatus(order.deliveryStatus) : "Не создана"} />
              </div>

              <div className="rounded-lg border border-border bg-background p-4">
                <p className="text-sm font-semibold text-foreground">Позиции заказа</p>
                <div className="mt-3 grid gap-2">
                  {order.items.map((item) => (
                    <div className="flex flex-wrap items-center justify-between gap-3 text-sm" key={item.id}>
                      <span className="text-foreground">{item.title}</span>
                      <span className="text-muted">{item.quantity} × {item.unitPrice} = {item.totalPrice} {order.currency}</span>
                    </div>
                  ))}
                  {!order.items.length ? <p className="text-sm text-muted">Состав заказа пока недоступен.</p> : null}
                </div>
              </div>

              <PartnerOrderActions
                compact
                detailHref={`/partner/orders/${order.id}`}
                orderId={order.id}
                orderType={order.type}
                status={order.status}
              />
              <Link className="inline-flex min-h-11 items-center justify-center rounded-md border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground transition hover:border-primary hover:text-primary" href={`/partner/orders/${order.id}`}>
                Открыть детали
              </Link>
            </CardContent>
          </Card>
        ))}
        {!visibleOrders.length ? (
          <Card><CardContent className="p-5 text-sm text-muted">{unavailable ? "Данные заказов временно недоступны." : orders.length ? "По выбранному статусу заказов нет." : "Заказов у текущего бизнеса пока нет."}</CardContent></Card>
        ) : null}
      </section>
    </PartnerLayout>
  );
}

function actionSuccessText(action?: string) {
  switch (action) {
    case "accept": return "Заказ принят партнёром. Статус и аудит подтверждены сервером.";
    case "reject": return "Заказ еды отклонён до оплаты. Статус платежа не изменён.";
    case "start_preparing": return "Заказ переведён в приготовление атомарно.";
    case "mark_ready": return "Заказ подтверждён как готовый к выдаче.";
    case "report_issue": return "Проблема зафиксирована в аудите без изменения заказа или оплаты.";
    case "request_cancellation": return "Запрос отмены зафиксирован для проверки; заказ и оплата не отменены.";
    default: return "Операционное действие подтверждено сервером.";
  }
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return <Card><CardContent className="space-y-3 p-5"><p className="text-sm font-medium text-muted">{label}</p><p className="text-3xl font-semibold text-primary">{value}</p><Badge variant="muted">Заказы</Badge></CardContent></Card>;
}

function SafeOrderStatusBadge({ status }: { status: string }) {
  if (status in orderStatusConfig) return <OrderStatusBadge status={status as keyof typeof orderStatusConfig} />;
  return <Badge variant="warning">{displayOrderStatus(status)}</Badge>;
}

function Info({ label, value }: { label: string; value: string }) {
  return <div className="rounded-md border border-border bg-background p-3"><p className="text-xs text-muted">{label}</p><p className="break-all font-semibold text-foreground">{value}</p></div>;
}
