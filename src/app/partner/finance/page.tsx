import {readPartnerRefundAdjustmentPeriod} from "@/lib/finance/refund-adjustments";
import {readPartnerSettlementBalances} from "@/lib/finance/partner-settlements";
import {FinanceMonthFilter} from "@/components/finance/FinanceMonthFilter";
import Link from "next/link";
import { PartnerLayout } from "@/components/layout/PartnerLayout";
import { readPartnerSettlementPreview } from "@/lib/finance/settlement-preview";
import { readPartnerJournalReport } from "@/lib/finance/journal";
import { selectBishkekFinanceMonth } from "@/lib/finance/report-period";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";

type FinanceCardAmount = { currency: string; amount: number };

function FinanceAmounts({ amounts }: { amounts: FinanceCardAmount[] | null }) {
  if (amounts === null) return <Badge variant="muted">Не подтверждено</Badge>;
  if (!amounts.length) return <p className="text-sm text-muted">Нет зарегистрированных начислений.</p>;
  return <div className="grid gap-1">{amounts.map(row => (
    <strong key={row.currency} className="break-words text-lg text-foreground">
      {new Intl.NumberFormat("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(row.amount)} {row.currency}
    </strong>
  ))}</div>;
}

export default async function PartnerFinancePage({searchParams}:{searchParams:Promise<{month?:string}>}) {
  const period=selectBishkekFinanceMonth((await searchParams).month);
  const [preview,journal,adjustments,balances]=await Promise.all([
    readPartnerSettlementPreview(period),
    readPartnerJournalReport(period),readPartnerRefundAdjustmentPeriod(period),readPartnerSettlementBalances()
  ]);
  const financeFields: { label: string; note: string; amounts: FinanceCardAmount[] | null }[] = [
    { label: "Оборот по признанным операциям", note: "Выбранный месяц · до корректировок возвратов.", amounts: journal.ok ? journal.data.by_currency.map(row => ({currency:row.currency,amount:row.verified_provider_gross})) : null },
    { label: "Комиссия KÖL", note: "Выбранный месяц · до корректировок возвратов.", amounts: journal.ok ? journal.data.by_currency.map(row => ({currency:row.currency,amount:row.recognized_platform_fee})) : null },
    { label: "Остаток к выплате по документам", note: "За всё время · банковская сверка отдельно.", amounts: balances === null ? null : balances.filter(row => row.kind === "payout").map(row => ({currency:row.currency,amount:row.remaining})) },
    { label: "Выплачено", note: "Требуется история фактических выплат.", amounts: null }
  ];
  return (
    <PartnerLayout>
      <section className="space-y-6">
        <FinanceMonthFilter period={period}/>
        <div className="rounded-lg border border-warning/30 bg-warning/10 p-5">
          <Badge variant="warning">Финансовые операции ограничены</Badge>
          <h2 className="mt-3 text-2xl font-semibold text-foreground">Финансы</h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
            Начисления, комиссии и документальные остатки отображаются из финансового журнала. Фактические банковские выплаты не подтверждаются этим экраном.
          </p>
        </div>


        <Card>
          <CardHeader>
            <CardTitle>Мои операции — выбранный месяц</CardTitle>
            <CardDescription>
              Только ваш бизнес. Показатели основаны на данных PostgreSQL; расчёт комиссии предварительный.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {preview.ok ? (
              <>
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="rounded-lg border border-border bg-background p-4">
                    <p className="text-xs text-muted">Заказы и брони</p><p className="text-2xl font-semibold">{preview.data.counts.subjects}</p>
                  </div>
                  <div className="rounded-lg border border-border bg-background p-4">
                    <p className="text-xs text-muted">Подтверждённые платежи</p><p className="text-2xl font-semibold">{preview.data.counts.verified_paid_rows}</p>
                  </div>
                  <div className="rounded-lg border border-border bg-background p-4">
                    <p className="text-xs text-muted">Предварительные расчёты</p><p className="text-2xl font-semibold">{preview.data.counts.preview_eligible}</p>
                  </div>
                </div>
                {preview.data.by_currency.length?preview.data.by_currency.map(x=>(
                  <p className="rounded-lg border border-border bg-background p-3 text-sm" key={x.currency}>
                    {x.currency}: проверенный оборот {x.provider_verified_gross}, предварительная комиссия KÖL {x.provisional_platform_fee}.
                    Это не подтверждённая сумма к выплате.
                  </p>
                )):<p className="text-sm text-muted">Подтверждённых операций для расчёта пока нет. Комиссия и долг не выводятся из стоимости заявки.</p>}
              </>
            ) : <p className="text-sm text-muted">
              Проверяемая финансовая сводка недоступна. Данные другого партнёра не подставляются.
            </p>}
          </CardContent>
        </Card>


        <Card>
          <CardHeader>
            <CardTitle>Мои зарегистрированные проводки</CardTitle>
            <CardDescription>
              Только операции вашего бизнеса по дате признания; не является подтверждением банковской выплаты.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {journal.ok ? (
              <>
                <p>Подтверждённых проводок: <strong>{journal.data.journal_count}</strong>.</p>
                {journal.data.by_currency.length?journal.data.by_currency.map(row=>(
                  <div className="rounded-lg border border-border bg-background p-3" key={row.currency}>
                    <p>Признанная комиссия KÖL: <strong>{row.recognized_platform_fee} {row.currency}</strong>.</p>
                    <p>Учётное обязательство перед партнёром до выплат: {row.posted_partner_payable_before_payouts} {row.currency}.</p>
                    <p>Требование к партнёру до оплат: {row.posted_partner_receivable_before_collections} {row.currency}.</p>
                  </div>
                )):<p className="text-muted">За выбранный месяц проводок нет. Выплаты и прибыль — Не подтверждено.</p>}
              </>
            ) : <p className="text-muted">Журнал операций недоступен. Пустые суммы не подставляются.</p>}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Документальные корректировки возвратов</CardTitle><CardDescription>Выбранный месяц · отдельно по каждой валюте</CardDescription></CardHeader>
          <CardContent className="space-y-3 text-sm">
            {adjustments===null?<p className="text-muted">Сводка возвратов недоступна.</p>:adjustments.length?adjustments.map(x=><div key={x.currency} className="rounded-lg border border-border bg-background p-3">
              <p>Корректировка суммы возврата: <strong>{x.gross_reduction} {x.currency}</strong></p>
              <p>Корректировка комиссии по документам: {x.fee_reduction} {x.currency}</p>
            </div>):<p className="text-muted">За выбранный месяц корректировок возвратов нет.</p>}
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>Документальные взаиморасчёты</CardTitle><CardDescription>За всё время, отдельно по валютам. Учтены документальные корректировки возвратов; банковская сверка остаётся отдельной.</CardDescription></CardHeader>
          <CardContent className="space-y-3 text-sm">
            {balances===null?<p className="text-muted">Сводка взаиморасчётов недоступна.</p>:balances.length?balances.map(x=><div key={x.currency+":"+x.kind} className="grid gap-3 rounded-lg border border-border bg-background p-4 sm:grid-cols-2">
              <div><p>{x.kind==="payout"?"Выплата партнёру":"Получение комиссии"} · {x.currency}</p><strong>{x.obligation} {x.currency}</strong></div>
              <div><p>Учтено по документам</p><strong>{x.recorded} {x.currency}</strong></div>
              <div><p>Остаток по документам</p><strong>{x.remaining} {x.currency}</strong></div>
              <div><p>Превышение начисления по документам</p><strong>{x.excess} {x.currency}</strong></div>
            </div>):<p className="text-muted">Нет зарегистрированных начислений.</p>}
            <Link href="/partner/finance/requests" className="inline-flex rounded-lg border border-border px-4 py-3 font-semibold text-primary">Заявки на выплату</Link>
          </CardContent>
        </Card>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {financeFields.map((field) => (
            <Card key={field.label}>
              <CardContent className="space-y-3 p-5">
                <p className="text-sm font-semibold text-foreground">{field.label}</p>
                <FinanceAmounts amounts={field.amounts}/>
                <p className="text-sm leading-6 text-muted">{field.note}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid gap-5 xl:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Транзакции и выплаты</CardTitle>
              <CardDescription>Документальные начисления доступны выше. Банковские выплаты требуют отдельного подтверждения.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-6 text-muted">
              <p>Заказ или бронь не считаются фактом выплаты партнёру.</p>
              <p>Статус оплаты клиента не используется для расчёта остатка к выплате без отдельного финансового журнала.</p>
              <p>Заявка на выплату доступна по зарегистрированным обязательствам. Одобрение не означает банковский перевод.</p>
              <Link href="/partner/finance/requests" className="inline-flex rounded-lg border border-border px-4 py-3 font-semibold text-primary">Заявки на выплату</Link>
            </CardContent>
          </Card>

          <Card className="border-warning/40 bg-warning/10">
            <CardHeader>
              <CardTitle>Комиссия платформы</CardTitle>
              <CardDescription>UI не содержит условной процентной ставки.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm leading-6 text-muted">
              <p>Фактическая комиссия должна определяться подтверждёнными коммерческими условиями партнёра и серверной финансовой логикой.</p>
              <Badge variant="muted">Ставка не подтверждена</Badge>
            </CardContent>
          </Card>
        </div>

        <Card className="border-danger/30 bg-danger/10">
          <CardHeader>
            <CardTitle>Банковские выплаты подтверждаются отдельно</CardTitle>
            <CardDescription>
              Этот экран не переводит деньги и не изменяет статус оплаты. Заявки на выплату доступны по зарегистрированным обязательствам.
            </CardDescription>
          </CardHeader>
        </Card>
      </section>
    </PartnerLayout>
  );
}
