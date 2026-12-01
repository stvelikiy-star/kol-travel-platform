import { PartnerLayout } from "@/components/layout/PartnerLayout";
import { PartnerIssueEscalationPanel } from "@/app/partner/_components/PartnerIssueEscalationPanel";
import { PartnerBookingActions } from "@/components/partner/PartnerBookingActions";
import { PartnerWarningCard } from "@/components/partner/PartnerWarningCard";
import { BookingStatusBadge } from "@/components/status/BookingStatusBadge";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import { displayOrderType, displayPaymentStatus } from "@/lib/i18n/status-labels";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { getPartnerBookingsReadResult } from "@/lib/data/partner-bookings-read";

type BookingSearchParams = {
  partnerAction?: string | string[];
  action?: string | string[];
  code?: string | string[];
  status?: string | string[];
};

const filters = [
  { key: "all", label: "Все" },
  { key: "pending", label: "Новые" },
  { key: "confirmed", label: "Подтверждённые" },
  { key: "checked_in", label: "Гости заселены" },
  { key: "completed", label: "Завершённые" },
  { key: "cancelled", label: "Отменённые" },
  { key: "rejected", label: "Отклонённые" },
  { key: "no_show", label: "Неявки" }
] as const;

function first(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function PartnerBookingsPage({ searchParams }: { searchParams?: Promise<BookingSearchParams> }) {
  const resolvedSearchParams = await searchParams;
  const actionState = first(resolvedSearchParams?.partnerAction);
  const action = first(resolvedSearchParams?.action);
  const actionCode = first(resolvedSearchParams?.code);
  const result = await getPartnerBookingsReadResult();
  const bookings = result.ok ? result.data : [];
  const requestedStatus = first(resolvedSearchParams?.status);
  const selectedStatus = filters.find(filter => filter.key === requestedStatus)?.key ?? "all";
  const visibleBookings = selectedStatus === "all" ? bookings : bookings.filter(booking => booking.status === selectedStatus);
  const newBookings = bookings.filter((booking) => booking.status === "pending").length;
  const confirmedBookings = bookings.filter((booking) => booking.status === "confirmed").length;
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Bishkek", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(new Date());
  const date = Object.fromEntries(parts.map(part => [part.type, part.value]));
  const today = `${date.year}-${date.month}-${date.day}`;
  const todayBookings = bookings.filter((booking) => booking.startDate === today).length;
  const attentionBookings = bookings.filter((booking) => ["pending", "cancelled", "rejected", "no_show"].includes(booking.status)).length;

  return (
    <PartnerLayout>
      <PartnerIssueEscalationPanel context="bookings" />

      <Card className="overflow-hidden">
        <div className="bg-linear-to-br from-secondary via-primary to-accent p-6 text-white">
          <Badge className="border-white/30 bg-white text-primary">Управление бронированиями</Badge>
          <h2 className="mt-4 text-2xl font-semibold leading-tight sm:text-3xl">Брони партнёра</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/85">
            CRM броней жилья и туров. Данные и разрешённые действия ограничены бизнесом текущего партнёра.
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

      <PartnerWarningCard
        description={result.ok
          ? result.source === "mock"
            ? "Демонстрационный режим: показаны тестовые бронирования, реальные записи не изменяются."
            : "Бронирования загружаются из защищённого источника; разрешённые изменения статуса выполняются сервером."
          : "Бронирования недоступны: не подтверждены права доступа или безопасная загрузка данных."}
        title={result.ok ? (result.source === "mock" ? "Демонстрационный режим" : "Защищённое управление бронированиями") : "Данные недоступны"}
        tone={result.ok ? "info" : "danger"}
      />

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Новые брони" value={result.ok ? newBookings : "—"} />
        <StatCard label="Подтверждённые" value={result.ok ? confirmedBookings : "—"} />
        <StatCard label="Сегодня" value={result.ok ? todayBookings : "—"} />
        <StatCard label="Требуют внимания" value={result.ok ? attentionBookings : "—"} />
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Фильтры</CardTitle>
          <CardDescription>Выберите статус бронирования.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {filters.map(filter => (
            <Link key={filter.key}
              href={filter.key === "all" ? "/partner/bookings" : `/partner/bookings?status=${filter.key}`}
              aria-current={selectedStatus === filter.key ? "page" : undefined}
              className={`inline-flex min-h-11 items-center rounded-md border px-4 py-2 text-sm font-semibold ${selectedStatus === filter.key ? "border-primary bg-primary text-white" : "border-border bg-surface text-foreground"}`}>
              {filter.label}
            </Link>
          ))}
        </CardContent>
      </Card>

      <PartnerWarningCard
        description="Партнёр управляет подтверждением и операционным завершением. Доступность номеров/туров остаётся отдельным модулем."
        items={[
          "Новая бронь: подтвердить или отклонить",
          "Stay: confirmed → checked_in → completed",
          "Тур: от подтверждения до завершения без регистрации прибытия",
          "Запрос отмены не отменяет бронь и не запускает возврат",
          "Партнёр не может менять статус оплаты"
        ]}
        title="Операционные ограничения"
        tone="warning"
      />

      <section className="grid gap-4">
        {result.ok && visibleBookings.length === 0 ? (
          <Card><CardContent className="p-4 text-sm text-muted">По выбранному статусу бронирований нет.</CardContent></Card>
        ) : null}
        {visibleBookings.map((booking) => (
          <Card key={booking.id}>
            <CardHeader>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <CardTitle>{booking.title}</CardTitle>
                  <CardDescription>
                    {booking.id} · Client {booking.clientUserId}
                  </CardDescription>
                </div>
                <BookingStatusBadge status={booking.status} />
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-3 md:grid-cols-4">
                <Info label="Тип" value={displayOrderType(booking.type)} />
                <Info label="Даты" value={`${booking.startDate}${booking.endDate ? ` - ${booking.endDate}` : ""}`} />
                <Info label="Гости" value={`${booking.guests}`} />
                <Info label="Сумма" value={`${booking.total} ${booking.currency}`} />
              </div>
              <div className="grid gap-3 md:grid-cols-3">
                <Info label="Оплата" value={displayPaymentStatus(booking.paymentStatus)} />
                <Info label="Бизнес" value={booking.businessId} />
                <Info label="Объект" value={booking.title} />
              </div>
            </CardContent>
            <CardContent className="pt-0">
              <PartnerBookingActions
                bookingId={booking.id}
                compact
                detailHref={`/partner/bookings/${booking.id}`}
                status={booking.status}
                type={booking.type}
              />
            </CardContent>
          </Card>
        ))}
      </section>
    </PartnerLayout>
  );
}

function actionSuccessText(action?: string) {
  const messages: Record<string, string> = {
    confirm: "Бронь подтверждена сервером и записана в историю.",
    reject: "Бронь отклонена сервером; зарезервированные места безопасно освобождены.",
    check_in: "Прибытие гостя подтверждено сервером.",
    complete: "Бронь завершена сервером и записана в историю.",
    report_issue: "Проблема по брони зафиксирована для проверки.",
    request_cancellation: "Запрос отмены зафиксирован. Бронь и статус оплаты не изменены."
  };
  return messages[action ?? ""] ?? "Действие подтверждено сервером.";
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <Card>
      <CardContent className="space-y-3 p-5">
        <p className="text-sm font-medium text-muted">{label}</p>
        <p className="text-3xl font-semibold text-primary">{value}</p>
        <Badge variant="muted">Брони</Badge>
      </CardContent>
    </Card>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-background p-3">
      <p className="text-xs text-muted">{label}</p>
      <p className="font-semibold text-foreground">{value}</p>
    </div>
  );
}
