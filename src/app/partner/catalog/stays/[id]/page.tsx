import { randomUUID } from "node:crypto";
import { partnerRoomWriteAction } from "@/app/actions/partner/partnerRoomWrite";
import { requirePartner } from "@/lib/auth/roles";
import type { PartnerRoom } from "@/lib/types/partner-availability";
import { displayBusinessStatus } from "@/lib/i18n/status-labels";
import type { ReactNode } from "react";
import { PartnerLayout } from "@/components/layout/PartnerLayout";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/Card";
import { getPartnerAvailabilityReadResult } from "@/lib/data/partner-availability-read";

type PageProps = { params: Promise<{ id: string }>; searchParams?: Promise<{ roomWrite?: string }> };

export function generateStaticParams() {
  return [];
}

export default async function PartnerStayDetailPage({ params, searchParams }: PageProps) {
  const { id } = await params;
  const result = await getPartnerAvailabilityReadResult();
  if (!result.ok) return <NotFoundState unavailable />;
  const stay = result.data.stays.find((item) => item.id === id);
  if (!stay) return <NotFoundState />;
  const rooms = result.data.rooms.filter((room) => room.stayId === stay.id && room.businessId === stay.businessId);
  const mock = result.source === "mock";
  const partner = mock ? null : await requirePartner();
  const canWrite = !mock && !!partner?.ok && partner.data.partnerId === stay.businessId && ["partner_owner", "partner_manager"].includes(partner.data.role);
  const notice = (await searchParams)?.roomWrite;

  return (
    <PartnerLayout>
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <Badge variant="info">Жильё</Badge>
              <CardTitle className="mt-3 text-2xl">{stay.title}</CardTitle>
              <CardDescription>{stay.description}</CardDescription>
            </div>
            <Badge variant={stay.status === "active" || stay.status === "published" ? "success" : "warning"}>{displayBusinessStatus(stay.status)}</Badge>
          </div>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Info label="Цена" value={stay.minPricePerNight > 0 ? `${stay.minPricePerNight} ${stay.currency}` : "Не указано"} />
          <Info label="Расположение" value={stay.location || "Не указано"} />
          <Info label="Номера" value={String(rooms.length)} />
          <Info label="Активные номера" value={String(rooms.filter((room) => room.status === "active").length)} />
        </CardContent>
        <CardFooter className="flex flex-wrap gap-2">
          <StyledLink href="/partner/catalog/stays">Каталог жилья партнёра</StyledLink>
          <StyledLink href="/partner/availability/rooms">Доступность номеров</StyledLink>
          <StyledLink href="/partner/bookings">Бронирования</StyledLink>
          {(stay.status === "active" || stay.status === "published") && <StyledLink href={`/stays/${stay.slug}`}>Просмотреть публичную страницу</StyledLink>}
        </CardFooter>
      </Card>
      {mock && <Card><CardContent className="p-4 text-sm text-muted">Демонстрационный режим. Изменение реальных данных недоступно.</CardContent></Card>}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold text-foreground">Номера</h2>
        {notice === "success" || notice === "error" ? <Card><CardContent className="p-4 text-sm" role="status">{notice === "success" ? "Изменения номера сохранены." : "Изменение номера отклонено. Проверьте данные и права доступа."}</CardContent></Card> : null}
        {canWrite && <Card><CardHeader><CardTitle>Добавить номер</CardTitle></CardHeader><CardContent className="p-5"><RoomForm stayId={stay.id} /></CardContent></Card>}
        {rooms.length === 0 && <Card><CardContent className="p-5 text-muted">Нет номеров</CardContent></Card>}
        {rooms.map((room) => {
          const dates = result.data.roomAvailability.filter((entry) => entry.roomId === room.id);
          return (
            <Card key={room.id}>
              <CardHeader>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <CardTitle>{room.title}</CardTitle>
                  <Badge variant={room.status === "active" ? "success" : "warning"}>{displayBusinessStatus(room.status)}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-3 sm:grid-cols-2">
                  <Info label="Цена за ночь" value={room.pricePerNight > 0 ? `${room.pricePerNight} ${stay.currency}` : "Не указано"} />
                  <Info label="Вместимость" value={String(room.capacity)} />
                </div>
                {canWrite && ["draft","rejected","under_review","approved"].includes(room.status) ? <RoomForm stayId={stay.id} room={room} /> : null}
                {canWrite && room.status === "draft" ? <form action={partnerRoomWriteAction}><RoomHidden stayId={stay.id} roomId={room.id} action="submit" /><button type="submit" className="min-h-11 rounded-md bg-primary px-4 text-sm font-semibold text-white">Отправить на проверку</button></form> : null}
                {canWrite && room.status === "active" ? <p className="text-sm text-muted">Для изменения базовой цены опубликованного номера сначала обратитесь к администратору. Особая цена на новые даты задаётся в календаре.</p> : null}
                <h3 className="font-semibold text-foreground">Доступность</h3>
                {dates.length === 0 ? <p className="text-sm text-muted">Нет опубликованных дат</p> : (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                    {dates.map((entry) => (
                      <div key={entry.id} className="space-y-2 rounded-lg border border-border bg-background p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <p className="font-semibold">{entry.date}</p>
                          <Badge variant={entry.status === "available" && entry.availableCount > 0 && room.status === "active" ? "success" : "warning"}>{displayBusinessStatus(entry.status)}</Badge>
                        </div>
                        <Info label="Свободных номеров" value={String(entry.availableCount)} />
                        <Info label="Цена за ночь" value={entry.pricePerNight > 0 ? `${entry.pricePerNight} ${stay.currency}` : "Не указано"} />
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
              <CardFooter><StyledLink href="/partner/availability/rooms">Управление доступностью номеров</StyledLink></CardFooter>
            </Card>
          );
        })}
      </section>
      <Card>
        <CardContent className="p-4 text-sm text-muted">
          Закрытие даты блокирует только новые бронирования. Подтверждённые брони, оплаты, количество мест и цены остаются неизменными.
        </CardContent>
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
          <CardTitle>{unavailable ? "Доступность номеров недоступна: безопасное чтение данных не удалось." : "Жильё не найдено"}</CardTitle>
          <CardDescription>Объект недоступен или не принадлежит авторизованному бизнесу.</CardDescription>
        </CardHeader>
        <CardFooter><StyledLink href="/partner/catalog/stays">Назад к каталогу</StyledLink></CardFooter>
      </Card>
    </PartnerLayout>
  );
}

function RoomHidden({ stayId, roomId = "", action }: { stayId: string; roomId?: string; action: "create" | "update" | "submit" }) {
  return <><input type="hidden" name="stayId" value={stayId} /><input type="hidden" name="roomId" value={roomId} /><input type="hidden" name="action" value={action} /><input type="hidden" name="requestId" value={randomUUID()} /></>;
}

function RoomForm({ stayId, room }: { stayId: string; room?: PartnerRoom }) {
  const field = "min-h-11 rounded-md border border-border bg-background px-3 text-foreground";
  return (
    <form action={partnerRoomWriteAction} className="grid gap-3 rounded-lg border border-border p-4 sm:grid-cols-3">
      <RoomHidden stayId={stayId} roomId={room?.id} action={room ? "update" : "create"} />
      <label className="grid gap-1 text-sm font-semibold">Название номера<input className={field} name="title" required minLength={2} maxLength={160} defaultValue={room?.title} /></label>
      <label className="grid gap-1 text-sm font-semibold">Вместимость<input className={field} name="capacity" type="number" min={1} max={1000} step={1} required defaultValue={room?.capacity} /></label>
      <label className="grid gap-1 text-sm font-semibold">Цена за ночь<input className={field} name="price" type="number" min={0.01} max={10000000} step={0.01} required defaultValue={room && room.pricePerNight > 0 ? room.pricePerNight : undefined} /></label>
      <div className="sm:col-span-3 space-y-2">
        <p className="text-xs text-muted">Сохранение создаёт черновик. Публикация возможна только после проверки администратором.</p>
        <button type="submit" className="min-h-11 rounded-md bg-primary px-4 text-sm font-semibold text-white">{room ? "Сохранить изменения" : "Создать черновик"}</button>
      </div>
    </form>
  );
}
