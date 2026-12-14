# Подготовка очистки веток — 14.12.2026

В инвентаре **134** веток, существовавших до создания рабочей ветки `fix/kol-agent-rules-20261214`. После её создания API показывает 135 веток; новую рабочую ветку в список согласования не включали. Данные прочитаны из GitHub API и локально загруженного git-графа. Категории PR определены по текущей видимости PR и имени source branch; предок `main` проверен по Git-графу. Дата — дата последнего коммита в GitHub на момент снимка. Рекомендации подготовительные: ничего не закрывалось и не удалялось.

## Сводка

| Категория | Количество |
|---|---:|
| Слитый PR | 59 |
| Предок main | 2 |
| Закрытый PR без слияния | 54 |
| Без PR | 10 |
| Открытый PR | 9 |

## Все ветки

| Ветка | Категория | PR | Последний коммит | Рекомендация |
|---|---|---:|---:|---|
| `audit/kol-p0-hardening-20261119` | Открытый PR | #167 | 2026-11-19 | оставить |
| `audit/kol-p0-hardening-isolated-20261119-gpt6` | Закрытый PR без слияния | #168 | 2026-11-19 | закрыть |
| `audit/kol-stage2-security-tests-20261022` | Открытый PR | #147 | 2026-10-22 | оставить |
| `chore/actions-node24-runtime` | Слитый PR | #60 | 2026-08-31 | закрыть |
| `chore/kol-ci-bootstrap-20260820` | Слитый PR | #25 | 2026-08-20 | закрыть |
| `chore/kol-ci-runtime-eslint-20260820` | Слитый PR | #26 | 2026-08-20 | закрыть |
| `chore/kol-dev-audit-diagnostic-20260821` | Закрытый PR без слияния | #40 | 2026-08-21 | закрыть |
| `chore/kol-eslint-link-rule-cleanup-20260821` | Закрытый PR без слияния | #41 | 2026-08-21 | закрыть |
| `chore/next16-config-cleanup` | Слитый PR | #61 | 2026-08-31 | закрыть |
| `codex/fail-closed-production-gate-2026-09-29` | Слитый PR | #114 | 2026-09-29 | закрыть |
| `codex/fix-dev-audit-2026-09-30` | Слитый PR | #127 | 2026-09-30 | закрыть |
| `codex/fix-kg-copyright-audit-2026-09-29-v2` | Закрытый PR без слияния | #116 | 2026-09-29 | закрыть |
| `codex/fix-kg-copyright-audit-2026-09-29-v3` | Закрытый PR без слияния | #117 | 2026-09-29 | закрыть |
| `codex/fix-kg-copyright-audit-2026-09-29-v4` | Слитый PR | #118 | 2026-09-29 | закрыть |
| `codex/fix-kg-footer-audit-2026-09-29` | Слитый PR | #115 | 2026-09-29 | закрыть |
| `codex/kol-delivery-catalog-fix-20261007` | Без PR | — | 2026-10-07 | оставить |
| `codex/kol-delivery-unified-2026-09-30` | Слитый PR | #126 | 2026-09-30 | закрыть |
| `codex/kol-full-plan-2026-09-29` | Слитый PR | #111 | 2026-09-29 | закрыть |
| `codex/kol-i18n-final-20261007` | Без PR | — | 2026-10-07 | оставить |
| `codex/kol-ky-audit-2026-09-29` | Слитый PR | #112 | 2026-09-29 | закрыть |
| `codex/kol-ky-final-polish-2026-09-29` | Слитый PR | #113 | 2026-09-29 | закрыть |
| `codex/kol-onboarding-selected-design-20261008` | Без PR | — | 2026-10-07 | оставить |
| `codex/kol-onboarding-staging-20261008` | Открытый PR | #129 | 2026-10-08 | оставить |
| `codex/kol-paladin-image-fix-2026-09-30` | Без PR | — | 2026-09-30 | оставить |
| `demo/kol-presentation-polish-20260826` | Слитый PR | #52 | 2026-08-26 | закрыть |
| `demo/kol-presentation-polish-wave2-20260826` | Слитый PR | #53 | 2026-08-26 | закрыть |
| `demo/kol-presentation-polish-wave3-20260826` | Слитый PR | #54 | 2026-08-26 | закрыть |
| `design/kol-next-20261121` | Слитый PR | #174 | 2026-11-22 | закрыть |
| `design/kol-premium-ui-2026-09-29` | Без PR | — | 2026-09-29 | оставить |
| `docs/current-kol-status-20260829` | Слитый PR | #58 | 2026-08-29 | закрыть |
| `docs/kol-live-baseline-staging-runbook-20260821` | Закрытый PR без слияния | #43 | 2026-08-21 | закрыть |
| `docs/kol-master-context-v4-20260820` | Закрытый PR без слияния | #17 | 2026-08-20 | закрыть |
| `docs/kol-master-context-v6-20260821` | Закрытый PR без слияния | #46 | 2026-08-21 | закрыть |
| `feat/admin-catalog-moderation` | Закрытый PR без слияния | #71 | 2026-09-01 | закрыть |
| `feat/admin-catalog-moderation-current-main` | Закрытый PR без слияния | #76 | 2026-09-05 | закрыть |
| `feat/atomic-client-booking-2026-09-28` | Слитый PR | #101 | 2026-09-28 | закрыть |
| `feat/client-navigation-delivery-2026-09-28` | Слитый PR | #100 | 2026-09-28 | закрыть |
| `feat/kol-assistant-operator-handoff-20261201` | Слитый PR | #190 | 2026-12-01 | закрыть |
| `feat/kol-assistant-preview-20261126` | Открытый PR | #183 | 2026-11-26 | оставить |
| `feat/kol-brand-system-2026-09-28` | Закрытый PR без слияния | #102 | 2026-09-28 | закрыть |
| `feat/kol-client-assistant-main-20261206` | Слитый PR | #199 | 2026-12-06 | закрыть |
| `feat/kol-client-catalog-assistant-20261201` | Закрытый PR без слияния | #193 | 2026-12-06 | закрыть |
| `feat/kol-content-visual-editor-20261123` | Слитый PR | #177 | 2026-11-23 | закрыть |
| `feat/kol-hotel-visual-cards-2026-09-28` | Закрытый PR без слияния | #106 | 2026-09-28 | закрыть |
| `feat/kol-intake-order-link-20261117` | Закрытый PR без слияния | #166 | 2026-11-17 | закрыть |
| `feat/kol-model-grounded-retrieval-20261201` | Слитый PR | #191 | 2026-12-01 | закрыть |
| `feat/kol-production-client-registration-20261206` | Слитый PR | #201 | 2026-12-06 | закрыть |
| `feat/kol-staff-live-assistant-20261201` | Слитый PR | #189 | 2026-12-01 | закрыть |
| `feat/kol-superadmin-user-access-20261124` | Слитый PR | #180 | 2026-11-25 | закрыть |
| `feat/partner-booking-completion` | Слитый PR | #85 | 2026-09-13 | закрыть |
| `feat/partner-catalog-availability` | Слитый PR | #75 | 2026-09-01 | закрыть |
| `feat/partner-stop-runtime` | Слитый PR | #73 | 2026-09-01 | закрыть |
| `feature/chatgpt-issue-66` | Закрытый PR без слияния | #7 | 2026-08-14 | закрыть |
| `feature/kol-ai-agent-v1` | Открытый PR | #128 | 2026-10-02 | оставить |
| `feature/kol-catalog-media-storage-20260820` | Закрытый PR без слияния | #19 | 2026-08-20 | закрыть |
| `feature/kol-client-profile-simplify-20261021` | Закрытый PR без слияния | #133 | 2026-10-21 | закрыть |
| `feature/kol-delivery-lifecycle-20260820` | Закрытый PR без слияния | #23 | 2026-08-20 | закрыть |
| `feature/kol-final-polish-v1-20260821` | Без PR | — | 2026-08-21 | оставить |
| `feature/kol-observability-rollback-20260820` | Закрытый PR без слияния | #24 | 2026-08-20 | закрыть |
| `feature/kol-order-transaction-core-20260820` | Закрытый PR без слияния | #18 | 2026-08-20 | закрыть |
| `feature/kol-payment-integrity-20260820` | Закрытый PR без слияния | #22 | 2026-08-20 | закрыть |
| `feature/kol-product-experience-20261022` | Закрытый PR без слияния | #144 | 2026-10-22 | закрыть |
| `feature/kol-public-booking-detail-read-v1-20260821` | Закрытый PR без слияния | #48 | 2026-08-21 | закрыть |
| `feature/kol-real-booking-actions-v1-20260821` | Закрытый PR без слияния | #49 | 2026-08-21 | закрыть |
| `feature/kol-real-booking-ui-v1-20260821` | Слитый PR | #51 | 2026-08-26 | закрыть |
| `feature/kol-real-booking-ui-v1-20260821-copy-check` | Без PR | — | 2026-08-21 | оставить |
| `feature/kol-staging-readiness-20260820` | Закрытый PR без слияния | #20 | 2026-08-20 | закрыть |
| `feature/kol-unified-delivery-20261021` | Закрытый PR без слияния | #132 | 2026-10-21 | закрыть |
| `fix/align-local-storage-live` | Слитый PR | #94 | 2026-09-14 | закрыть |
| `fix/audit-production-env-fail-closed` | Слитый PR | #57 | 2026-08-29 | закрыть |
| `fix/auth-core-import-cycle` | Закрытый PR без слияния | #9 | 2026-08-14 | закрыть |
| `fix/booking-reject-inventory-release` | Слитый PR | #84 | 2026-09-12 | закрыть |
| `fix/cabinet-read-identity-guards` | Закрытый PR без слияния | #10 | 2026-08-14 | закрыть |
| `fix/deployment-env-selftest-unicode-path` | Слитый PR | #59 | 2026-08-31 | закрыть |
| `fix/kol-admin-dashboard-20261201` | Слитый PR | #195 | 2026-12-01 | закрыть |
| `fix/kol-ai-owner-workspace-20261201` | Закрытый PR без слияния | #192 | 2026-12-01 | закрыть |
| `fix/kol-ai-session-guard-20261117` | Открытый PR | #165 | 2026-11-17 | оставить |
| `fix/kol-booking-idempotency-hardening-20261022` | Открытый PR | #149 | 2026-10-22 | оставить |
| `fix/kol-booking-request-selection-20261201` | Слитый PR | #186 | 2026-12-01 | закрыть |
| `fix/kol-ci-artifact-eslint-config-20260827` | Слитый PR | #56 | 2026-08-27 | закрыть |
| `fix/kol-client-assistant-rls-20261206` | Слитый PR | #200 | 2026-12-06 | закрыть |
| `fix/kol-completion-20261201` | Слитый PR | #194 | 2026-12-01 | закрыть |
| `fix/kol-hide-data-source-diagnostics-production-20260821` | Закрытый PR без слияния | #47 | 2026-08-21 | закрыть |
| `fix/kol-home-locale-residuals-20261214` | Открытый PR | #203 | 2026-12-14 | оставить |
| `fix/kol-i18n-full-coverage-20261123` | Слитый PR | #176 | 2026-11-23 | закрыть |
| `fix/kol-next-security-uplift-20261114` | Закрытый PR без слияния | #161 | 2026-11-14 | закрыть |
| `fix/kol-owner-access-usability-20261127` | Слитый PR | #185 | 2026-12-01 | закрыть |
| `fix/kol-owner-finance-summary-20261201` | Слитый PR | #188 | 2026-12-01 | закрыть |
| `fix/kol-owner-workspace-20261202` | Слитый PR | #196 | 2026-12-02 | закрыть |
| `fix/kol-partner-booking-filters-20261201` | Слитый PR | #187 | 2026-12-01 | закрыть |
| `fix/kol-production-data-source-guard-20260820` | Закрытый PR без слияния | #14 | 2026-08-20 | закрыть |
| `fix/kol-production-dependencies-20261021` | Закрытый PR без слияния | #135 | 2026-10-21 | закрыть |
| `fix/kol-public-intake-signed-rpc-20261206` | Слитый PR | #202 | 2026-12-12 | закрыть |
| `fix/kol-rls-security-baseline-20260820` | Закрытый PR без слияния | #13 | 2026-08-20 | закрыть |
| `fix/kol-role-workspaces-20261202` | Слитый PR | #198 | 2026-12-02 | закрыть |
| `fix/kol-room-governance-20261126` | Слитый PR | #184 | 2026-11-27 | закрыть |
| `fix/kol-room-review-20261202` | Слитый PR | #197 | 2026-12-02 | закрыть |
| `fix/kol-seasonal-assets-20261117` | Закрытый PR без слияния | #164 | 2026-11-17 | закрыть |
| `fix/kol-security-deps-20261110` | Закрытый PR без слияния | #157 | 2026-11-10 | закрыть |
| `fix/kol-sensitive-transaction-noindex-20261120` | Закрытый PR без слияния | #171 | 2026-11-20 | закрыть |
| `fix/kol-stage1-delivery-integrity-20261022` | Закрытый PR без слияния | #145 | 2026-10-22 | закрыть |
| `fix/kol-tailwind4-security-20261021` | Закрытый PR без слияния | #136 | 2026-10-21 | закрыть |
| `fix/restore-locale-order` | Слитый PR | #91 | 2026-09-14 | закрыть |
| `fix/restore-managed-supabase-roles` | Слитый PR | #92 | 2026-09-14 | закрыть |
| `fix/restore-supabase-admin-owner` | Слитый PR | #93 | 2026-09-14 | закрыть |
| `fix/stay-price-presentation-2026-09-28` | Закрытый PR без слияния | #99 | 2026-09-28 | закрыть |
| `integration/kol-pre-live-gate1-rc-20260821` | Закрытый PR без слияния | #45 | 2026-08-21 | закрыть |
| `integration/kol-unified-20261105` | Закрытый PR без слияния | #156 | 2026-11-06 | закрыть |
| `launch/production-gate-2026-09-25` | Закрытый PR без слияния | #97 | 2026-09-30 | закрыть |
| `launch/public-intake-2026-09-25` | Слитый PR | #96 | 2026-09-25 | закрыть |
| `main` | Предок main | — | 2026-12-14 | закрыть |
| `ops/free-live-backup-rehearsal` | Слитый PR | #87 | 2026-09-13 | закрыть |
| `ops/kol-approved-design-ubuntu-20261022` | Закрытый PR без слияния | #141 | 2026-10-22 | закрыть |
| `ops/kol-audited-preview-7735c16` | Без PR | — | 2026-08-22 | оставить |
| `ops/kol-auth-email-branding-20261124` | Слитый PR | #181 | 2026-11-24 | закрыть |
| `ops/kol-current-design-ubuntu-20261022` | Закрытый PR без слияния | #140 | 2026-10-22 | закрыть |
| `ops/kol-production-recovery-20261123` | Слитый PR | #178 | 2026-11-23 | закрыть |
| `ops/kol-ubuntu-compose-20261021` | Закрытый PR без слияния | #139 | 2026-10-21 | закрыть |
| `ops/live-backup-rehearsal` | Слитый PR | #83 | 2026-09-12 | закрыть |
| `ops/mvp-safe-launch-20260924` | Закрытый PR без слияния | #95 | 2026-09-24 | закрыть |
| `ops/run-live-backup-rehearsal` | Закрытый PR без слияния | #88 | 2026-09-13 | закрыть |
| `perf/kol-fk-index-baseline-20260820` | Закрытый PR без слияния | #21 | 2026-08-20 | закрыть |
| `release/kol-approved-ui-rc1-20261022` | Закрытый PR без слияния | #143 | 2026-11-04 | закрыть |
| `release/kol-cloud-production-canary-20261123` | Открытый PR | #175 | 2026-11-26 | оставить |
| `release/kol-consolidated-gate-20261117` | Закрытый PR без слияния | #163 | 2026-11-17 | закрыть |
| `release/kol-prod-admin-access-20261123` | Предок main | — | 2026-11-22 | закрыть |
| `release/kol-storage-policy-owner-ready-20261120` | Закрытый PR без слияния | #170 | 2026-11-20 | закрыть |
| `release/kol-unified-p0-20261120` | Слитый PR | #172 | 2026-11-23 | закрыть |
| `release/kol-unified-qa-candidate-20261125` | Слитый PR | #182 | 2026-12-06 | закрыть |
| `security/kol-booking-temporal-hardening-20260821` | Закрытый PR без слияния | #50 | 2026-08-21 | закрыть |
| `security/kol-next-15-5-21-20260820` | Слитый PR | #27 | 2026-08-20 | закрыть |
| `temp-check-ignore` | Без PR | — | 2026-08-21 | оставить |
| `test/kol-local-transaction-behavior-20260821` | Закрытый PR без слияния | #39 | 2026-08-21 | закрыть |
| `tmp-finalization-anchor` | Без PR | — | 2026-08-21 | оставить |

## Отдельные рекомендации по PR из задания

| PR | Статус на снимке | Рекомендация | Основание |
|---:|---|---|---|
| #128 | Open, Draft — KÖL AI Agent v1 | Оставить открытым до проверки объёма и пересечения с #165/#183; затем владелец выбирает продолжить или закрыть. | Старый Draft; автоматически не закрывать. |
| #129 | Open, Draft — selected design / passwordless onboarding | Оставить до сверки scope с актуальным onboarding и дизайном; не переносить повторно без проверки diff. | Старый Draft; не менять выбранный дизайн и регистрацию без решения. |
| #147 | Open, Draft — isolated authorization verification gate | Оставить; завершить проверку изолированного gate и связанных тестов до решения о merge/закрытии. | Относится к security verification; не ослаблять gate. |
| #149 | Open, Draft — booking idempotency remediation plan | Оставить до сверки плана с текущей реализацией и тестами идемпотентности. | PR сформулирован как remediation plan; сначала оценить актуальность. |
| #165 | Open, Draft — AI session guard | Оставить до проверки отличий от #128 и #183 и подтверждения, что защита нужна в текущей схеме. | Не включать модель/функции автоматически. |
| #167 | Open, Draft — P0 intake/CSP/role guards, NO DEPLOY | Оставить до точечной проверки diff и доказательств CI; не публиковать и не объединять без разрешения. | Сам PR отмечен NO DEPLOY; не трогать Production. |
| #175 | Open, Draft — isolated cloud Production canary gate | Оставить закрытым от выпуска; сверить с действующим canary gate и runbook. | Название исключает DNS cutover; не менять gate/Production. |
| #183 | Open, Draft — staff-only assistant foundation | Оставить до сверки с #128/#165 и проверки staff-only guards/QA. | Не подключать provider и не менять настройки модели. |
| #203 | Open, ready for review — homepage locale residuals | Не трогать: PR в работе. | Прямое указание владельца. |

Рекомендации по старым Draft — только для последующего решения владельца после просмотра diff/checks; в этом документе никакие PR/ветки не закрывались.
Особое условие: **#203 не трогать, он в работе**. Новая рабочая ветка и Draft PR #204 относятся к текущей задаче и не включены в список 134 веток для решения владельца.
