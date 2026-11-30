import { displayBusinessStatus } from "@/lib/i18n/status-labels";
import type { ReactNode } from "react";
import { PartnerLayout } from "@/components/layout/PartnerLayout";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { getPartnerAvailabilityReadResult } from "@/lib/data/partner-availability-read";

type PageProps = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return [];
}

export default async function PartnerTourDetailPage({ params }: PageProps) {
  const { id } = await params;
  const result = await getPartnerAvailabilityReadResult();
  if (!result.ok) return <NotFoundState unavailable />;
  const tour = result.data.tours.find((item) => item.id === id);
  if (!tour) return <NotFoundState />;
  const schedules = result.data.tourSchedules.filter((item) => item.tourId === tour.id);
  const mock = result.source === "mock";

  return (
    <PartnerLayout>
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <Badge variant="info">Тур</Badge>
              <CardTitle className="mt-3 text-2xl">{tour.title}</CardTitle>
              <CardDescription>{tour.description}</CardDescription>
            </div>
            <Badge variant={tour.status === "active" || tour.status === "published" ? "success" : "warning"}>{displayBusinessStatus(tour.status)}</Badge>
          </div>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Info label="Цена за человека" value={tour.price > 0 ? `${tour.price} ${tour.currency}` : "Не указано"} />
          <Info label="Продолжительность" value={tour.duration || "Не указано"} />
          <Info label="Расположение" value={tour.location || "Не указано"} />
          <Info label="Статус" value={displayBusinessStatus(tour.status)} />
        </CardContent>
        <CardFooter className="flex flex-wrap gap-2">
          <StyledLink href="/partner/catalog/tours">Каталог туров партнёра</StyledLink>
          <StyledLink href="/partner/availability/tours">Управление расписанием туров</StyledLink>
          <StyledLink href="/partner/bookings">Бронирования</StyledLink>
          {(tour.status === "active" || tour.status === "published") && <StyledLink href={`/tours/${tour.slug}`}>Просмотреть публичную страницу</StyledLink>}
        </CardFooter>
      </Card>
      {mock && <Card><CardContent className="p-4 text-sm text-muted">Демонстрационный режим. Изменение реальных данных недоступно.</CardContent></Card>}
      <Card>
        <CardHeader>
          <CardTitle>Расписание</CardTitle>
          <CardDescription>Закрытие отправления блокирует только новые бронирования тура. Подтверждённые брони, вместимость, занятые места и оплата остаются неизменными.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {schedules.length === 0 ? <p className="text-sm text-muted">Нет опубликованных дат</p> : schedules.map((schedule) => {
            const free = schedule.capacity - schedule.bookedCount;
            const open = tour.status === "active" && schedule.status === "available" && free > 0 && tour.price > 0;
            const label = schedule.status === "available" && free === 0 ? "Свободных мест нет" : !open && schedule.status === "available" ? "Недоступно" : displayBusinessStatus(schedule.status);
            return (
              <div className="space-y-3 rounded-lg border border-border bg-background p-4" key={schedule.id}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-foreground">{schedule.date} · {schedule.time}</p>
                  <Badge variant={open ? "success" : "warning"}>{label}</Badge>
                </div>
                <Info label="Вместимость" value={String(schedule.capacity)} />
                <Info label="Забронировано мест:" value={String(schedule.bookedCount)} />
                <Info label="Свободных мест" value={String(free)} />
              </div>
            );
          })}
        </CardContent>
        <CardFooter><StyledLink href="/partner/availability/tours">Управление расписанием туров</StyledLink></CardFooter>
      </Card>
    </PartnerLayout>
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

function StyledLink({ children, href }: { children: ReactNode; href: string }) {
  return (
    <a className="inline-flex min-h-11 items-center justify-center rounded-md border border-border bg-surface px-4 py-2 text-sm font-semibold text-foreground shadow-xs transition hover:border-primary hover:text-primary" href={href}>
      {children}
    </a>
  );
}

function NotFoundState({ unavailable = false }: { unavailable?: boolean }) {
  return (
    <PartnerLayout>
      <Card>
        <CardHeader>
          <Badge className="w-fit" variant="warning">{unavailable ? "Недоступно" : "Не найдено"}</Badge>
          <CardTitle>{unavailable ? "Расписание туров недоступно: безопасное чтение данных не удалось." : "Тур не найден"}</CardTitle>
          <CardDescription>Тур недоступен или не принадлежит авторизованному бизнесу.</CardDescription>
        </CardHeader>
        <CardFooter><StyledLink href="/partner/catalog/tours">Назад к каталогу</StyledLink></CardFooter>
      </Card>
    </PartnerLayout>
  );
}
