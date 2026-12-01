# KÖL — инструкция владельца: подготовка запуска, 01.12.2026

Статус: **NO-GO для публичного запуска**, gate canary. Документ не является разрешением на изменение живых систем. Основание: генеральное задание 01.12.2026 и действующие исходники. Исторические сведения о DNS, runtime flag и deployment не считать актуальной проверкой.

## 1. Версия и окружения

Кандидат: Draft PR #194, fix/kol-completion-20261201. До согласования публикации:
```sh
gh pr view 194 --repo stvelikiy-star/kol-travel-platform --json headRefOid,isDraft,mergeStateStatus,statusCheckRollup
gh run list --repo stvelikiy-star/kol-travel-platform --branch fix/kol-completion-20261201 --limit 30
```
Зафиксировать полный HEAD и отдельно результаты именно этого SHA. Отменённые и skipped jobs не считать PASS. Сохранить идентификатор предыдущего deployment, его SHA и конфигурацию проекта (без значений секретов). Merge только по письменному согласованию.

## 2. Роли, заявка, восстановление

| Блокер | Имеющийся сценарий | Критерий владельца |
|---|---|---|
| 2.1 JWT / RLS | scripts/qa-cloud-auth-roles.mjs, scripts/qa-cloud-delivery-e2e.mjs, .github/workflows/ci.yml | Четыре реальные роли, чужие ресурсы запрещены, реальные операции в отдельной QA, QA_AUTH_FINAL PASS, QA_DELIVERY_FINAL PASS, cleanup. Проверка MFA согласно действующей политике. |
| 2.2 Backup | production-backup-restore.yml, scripts/run-production-backup-restore-ci.sh | Зашифрованная копия именно Production, независимо восстановленная в disposable, сверены схема/identity/ACL/метаданные и файлы при наличии. |
| 2.3 Intake | scripts/qa-local-public-intake-runtime.mjs, scripts/qa-local-public-intake-atomic.mjs | Одна заявка через реальный server action, оператор видит тот же ID, replay один, конфликт отклонён, удаление исключительно согласованного тестового ID. |

Важно: текущий scripts/qa-trusted-trigger.mjs НЕ разрешает новую ветку #194. Не запускать старую ветку как доказательство нового SHA и не подменять переменные GitHub. Нужна отдельная авторизация владельца на SHA + цель для QA и последующее согласованное изменение allowlist/runner. Production-запись не выполнять в рамках данного задания. В существующем локальном intake runner подтверждены создание, replay, конфликт, чтение оператором и аудит; очистка точного ID до уничтожения disposable не доказана. Не считать её выполненной.

Последний доступный ранее подтверждённый recovery: run 46337708446, artifact 15450992850, 2026-12-01 09:58 Bishkek, срок до 31.12.2026, 189824 bytes. Storage при копировании: 0 объектов. Актуальность и непустой Storage отдельно NOT VERIFIED. Проверка журналов без обращения к БД:
```sh
gh run view 46337708446 --repo stvelikiy-star/kol-travel-platform --json headSha,status,conclusion,jobs
gh api repos/stvelikiy-star/kol-travel-platform/actions/runs/46337708446/artifacts --jq '.artifacts[] | {id,name,expired,expires_at,size_in_bytes}'
```
Владелец самостоятельно проверяет срок и наличие актуальной копии, хранит ключ восстановления отдельно от архива; не передаёт ключ в чат. Для повторного backup требуется отдельное разрешение; актуальный workflow dispatch ref и проверка source в shell должны совпадать, не обходить их.

## 3. DNS / HTTPS / почта — подготовка (2.4)

До изменения: экспортировать **полную** зону kol.on.kg из панели фактического DNS-провайдера. Сохранить дату, NS, SOA, DNSSEC/DS, все A/AAAA/CNAME/ALIAS, MX с приоритетами, все TXT (SPF, DKIM, DMARC и верификация), CAA, SRV, wildcard, поддомены, TTL. DKIM selectors брать из экспорта и почтовой панели, не угадывать. Сохранить прежний сайт и идентификатор прежнего deployment. Не менять NS и не переносить всю зону ради одного адреса.

Проверки владельца только после разрешения на работу с DNS:
```sh
dig kol.on.kg NS +noall +answer
dig kol.on.kg SOA +noall +answer
dig kol.on.kg A +noall +answer
dig kol.on.kg AAAA +noall +answer
dig kol.on.kg CNAME +noall +answer
dig kol.on.kg MX +noall +answer
dig kol.on.kg TXT +noall +answer
dig _dmarc.kol.on.kg TXT +noall +answer
dig kol.on.kg CAA +noall +answer
```
Сверить ответы авторитетных серверов с экспортом. Для каждого существующего DKIM selector и поддомена отдельно повторить запрос нужного типа. Конкретные target записи взять из Vercel Domains именно KÖL, а не из старой инструкции или чужого проекта. Не публиковать значения секретов. После согласования: заранее уменьшить TTL только изменяемых web-records (учесть прежний TTL); дождаться его истечения; заменить только согласованные записи web-hostname, включая несовместимые старые AAAA, если они есть. MX, SPF, DKIM, DMARC, NS, DS и сторонние поддомены не менять. Проверить DNS propagation, валидный TLS/HTTPS, тот же SHA, прежние mail-records, реальную входящую/исходящую почту с разрешения владельца. При ошибке вернуть точные прежние web-records и TTL из экспорта; проверить распространение и почту. Фактическое состояние DNS и SMTP NOT VERIFIED.

## 4. Canary → go — только проект изменений (2.5)

Действующий файл ops/cloud/PRODUCTION_CUTOVER_GATE.json остаётся неизменным. Предложение для отдельного согласования после доказательств:
- readinessDecision: canary → go.
- productionMultiRoleJwtE2e, independentProductionBackupRestore, publicIntakeLiveWriteAndIdempotency → pass только после подтверждённых журналов и отдельной записи evidence.
- dnsHttpsCutover → pass только после фактической приёмки DNS/HTTPS/почты; заранее не выставлять.
- releaseGateVersion/остальные поля изменять только по принятому формату; gate не является заменой независимого runtime switch.

Код уже имеет PRODUCTION_RUNTIME_IMPLEMENTATION_READY=true; текущее значение живого KOL_PRODUCTION_RUNTIME_READY неизвестно. Планируемый контракт Production: DATA_SOURCE_MODE=supabase, KOL_DEMO_ACCESS=false, ALCOHOL_MODULE_ENABLED=false, approved Production project URL/key, независимый KOL_INTAKE_IP_HMAC_KEY, корректный KOL_INTAKE_TRUSTED_IP_HEADER; public registration и online payments не включать. CSP остаётся Report-Only до проверки, ассистент только staff-only. Не менять эти значения сейчас.

Порядок: (1) письменное разрешение, точный SHA и предыдущий rollback; (2) preflight окружения без вывода секретов; (3) подтверждённые QA, recovery и intake; (4) согласованный merge и защищённый deployment, отдельная проверка runtime flag; (5) HTTPS/точный SHA/роли/ручной поток; (6) согласованное DNS-переключение и почта; (7) финальное подтверждение gate и открытие доступа. При любом FAIL — не открывать трафик; согласовать откат к предыдущему deployment и DNS из сохранённого снимка; не восстанавливать БД поверх живых данных автоматически. Никаких банковских операций.

## 5. Внешний read-only мониторинг (2.6)

```sh
node scripts/check-release-health.mjs 'https://APPROVED-HOST' 'FULL_40_CHARACTER_SHA' production
```
Подставить утверждённый origin без query/credentials и действительный SHA; для Preview последний параметр preview. Команда GET /api/health, timeout 10 секунд, без перенаправлений, без ключей, не логирует body. Exit 0 означает соответствие release+environment и инфраструктурную доступность Supabase; НЕ коммерческую приёмку. 401/403 — protected_not_verified, не отключать защиту ради мониторинга. После разрешённой публичной публикации владелец может запускать эту команду ночью своим существующим scheduler, сохраняя только итог и exit code. Сейчас запуск против живого URL не выполнялся.

## 6. Что остаётся

Миграционный манифест и полный replay последующих миграций не закрыты; прежний отклонённый блок не обходить. Дообновить проверяемую схему с отдельным разрешением, если оно потребуется. Проверка нативного KG, юридические условия и реальные облачные роли/почта остаются NOT VERIFIED. Не выдавать зелёный CI за GO.
