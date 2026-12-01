# KÖL — реестр пробелов 01.12.2026

Источник: CODEX_KOL_ANALYSIS_AND_COMPLETION_PROMPT_2026-12-01.md. База `69c356d8f4efcdab6eed53a4560f58b96716c80d`. Только исходники, GitHub metadata и исторические доказательства. Живые системы не запрашивались; значения секретов не читались. Skipped не PASS.

| Пункт | Статус | Доказательство/пробел | Закрытие/исполнитель |
|---|---|---|---|
| 0.1 | DONE-доказано | настоящий реестр | дополнять / Codex |
| 0.2 | DONE-доказано (ограниченная выборка) | main check-runs, последние 100 runs | точечная история отсутствующих workflow / Codex |
| 0.3 | DONE-доказано | старая ветка ahead=0 behind=25, #185 merged | не вливать старую ветку / Codex |
| 0.4 | OPEN | инвентарь всех SQL/ops ниже; исторический ledger 22.11 | текущий ledger только владельцем; disposable Codex |
| 0.5 | OPEN | deployment-safety.ts, check-deployment-env.mjs, env names ниже | полный статический скан checkout / Codex |
| gate 1 / 2.1 | NOT VERIFIED | cloud-auth-qa/cloud-delivery-e2e skipped | disposable + защищённый облачный сценарий / Codex, live владелец |
| gate 2 / 2.2 | NOT VERIFIED | исторический production-source-restore success; актуальный бэкап не проверен | восстановление disposable; реальная копия владельцем |
| gate 3 / 2.3 | NOT VERIFIED | qa-local-public-intake-atomic.mjs | идемпотентность/конфликт/точное удаление disposable / Codex |
| gate 4 / 1.1 | OPEN | main check-runs ниже; полный build/QA не исполнен | локальный/CI прогон / Codex |
| gate 5 / 2.4 | NOT VERIFIED | gate canary, DNS не проверялся | runbook DNS/MX/SPF/DKIM/DMARC / Codex; владелец |
| 1.2 | OPEN | 20261130071719 отсутствует в staging plan | plan + disposable RPC/ACL/аудит / Codex |
| 1.3 | OPEN | CSP report-only; HSTS без includeSubDomains; poweredByHeader не задан | opt-in CSP, регрессия заголовков / Codex |
| 1.4 | OPEN | preflight проверяет наличие ключей, не точный project ref | allowlist и проверка URL/ключа / Codex |
| 1.5 | OPEN | historical ledger 35: 3 versioned, 24 candidate, 8 unresolved; cleanroom четыре delta | сверить baseline coverage и последующие SQL / Codex |
| 1.6 | OPEN | owner-settlements.ts и finance UI существуют | тесты недоступных данных / Codex |
| 1.7 | OPEN | staff-only; #191 индекс статьи; #192 кабинет; #193 client scope вне задания | privacy/mock fetch, RU/KG/EN юридический draft / Codex |
| 1.8 | OPEN | public intake atomic; #193 check:action-auth FAIL | явные role guards, auth forms; не ослаблять CI / Codex |
| 1.9 | NOT VERIFIED | audit 0 из промта на старой базе | npm audit prod/dev, SBOM, Docker / Codex |
| 1.10 | OPEN | check-admin-translations.mjs, qa-i18n-route-matrix.mjs | прогон и исправления; KG проверка носителем |
| 2.5 | OPEN | gate canary; изменения запрещены | документ diff/rollback / Codex, владелец |
| 2.6 | DONE-без-доказательства | health endpoint существует | статический контракт + owner read-only script |
| 3.1 | OPEN | пустой каталог допустим | disposable empty RU/KG/EN |
| 3.2 | OPEN | admin support runtime | очередь/фильтры/аудит/roles |
| 3.3 | OPEN | кабинеты существуют | рабочий сценарий или явно недоступно |
| 3.4 | OPEN | payment/runtime gates | отрицательные тесты; ручное подтверждение |
| 4.1–4.3 | NOT VERIFIED | финального HEAD нет | build/QA/CI exact SHA, baseline unchanged |

## CI основного SHA

- recovery-source-contract: success (142533142023)
- production-source-restore: success (142533142022)
- production-connection-check: success (142533141624)
- authorized-visual-qa: skipped (142529698000)
- cloud-delivery-e2e: skipped (142529697187)
- cloud-auth-qa: skipped (142529696042)
- verify: success (142529693495)
- private-runtime (restore): success (142529693151)
- private-runtime (runtime): success (142529692517)

| Workflow | На main SHA в последних 100 runs | Последний наблюдаемый запуск |
|---|---|---|
| admin-catalog-governance-runtime.yml | NOT VERIFIED в выборке | success, 2026-12-01T09:26:55Z, f273b3161005, 46616538718 |
| admin-support-runtime.yml | NOT VERIFIED в выборке | success, 2026-12-01T09:26:55Z, f273b3161005, 46616538773 |
| ci.yml | success / 46615011249 | failure, 2026-12-01T09:26:55Z, f273b3161005, 46616538639 |
| client-profile-runtime.yml | NOT VERIFIED в выборке | success, 2026-12-01T09:26:55Z, f273b3161005, 46616538849 |
| client-support-runtime.yml | NOT VERIFIED в выборке | success, 2026-12-01T09:26:55Z, f273b3161005, 46616538698 |
| kol-auth-email-branding.yml | NOT VERIFIED в выборке | нет в последних 100 runs |
| kol-persistent-infrastructure.yml | success / 46615011288 | success, 2026-12-01T09:26:55Z, f273b3161005, 46616538802 |
| kol-persistent-migration-proof.yml | NOT VERIFIED в выборке | success, 2026-12-01T09:26:55Z, f273b3161005, 46616538827 |
| kol-production-cleanroom.yml | NOT VERIFIED в выборке | нет в последних 100 runs |
| kol-ubuntu-docker.yml | NOT VERIFIED в выборке | success, 2026-12-01T09:26:55Z, f273b3161005, 46616538898 |
| live-backup-restore-rehearsal.yml | NOT VERIFIED в выборке | нет в последних 100 runs |
| local-supabase-smoke.yml | NOT VERIFIED в выборке | success, 2026-12-01T09:26:55Z, f273b3161005, 46616538812 |
| partner-catalog-write-runtime.yml | NOT VERIFIED в выборке | success, 2026-12-01T09:26:55Z, f273b3161005, 46616538671 |
| production-backup-restore.yml | success / 46616004148 | success, 2026-12-01T09:23:41Z, 69c356d8f4ef, 46616004148 |
| public-flows.yml | NOT VERIFIED в выборке | success, 2026-12-01T09:26:55Z, f273b3161005, 46616538828 |
| visual-qa.yml | NOT VERIFIED в выборке | success, 2026-12-01T09:26:55Z, f273b3161005, 46616538725 |

## Ветки

- fix/kol-owner-access-usability-20261127 HEAD fa3997c2: ahead 0, повторный merge не требуется; не удалять.
- PR #192 HEAD b6a6e399187b: 12/12 workflow success по предыдущей проверке, open; сохранить staff workspace после проверки, без merge.
- PR #193 HEAD f273b3161005: check:action-auth FAIL, run 46616538639/job 142534991861, две exported actions не имеют явного checked-role guard по контракту CI. Сохранить ветку; клиентское расширение не включать в staff-only релиз. Не ослаблять проверку.
- Старую задачу KÖL automation прочитать не удалось: 404 Action not found. Остановка НЕ подтверждена.

## Полная инвентаризация SQL

Имена DRAFT не доказывают отсутствие применения; ledger 22.11 не доказывает SQL equality; фактическое применение в текущих live проектах NOT VERIFIED. Запрет на live доступ.

| Файл | staging plan | historical ledger candidate | текущий live |
|---|---|---|---|
| `supabase/migrations/20261120061152_courier_delivery_issue_read_access.sql` | нет | 20261120061152: versioned_repo_file | NOT VERIFIED |
| `supabase/migrations/20261120063622_admin_delivery_issue_lifecycle.sql` | нет | 20261120063622: versioned_repo_file | NOT VERIFIED |
| `supabase/migrations/20261120070116_courier_issue_insert_validation.sql` | нет | 20261120070116: versioned_repo_file | NOT VERIFIED |
| `supabase/migrations/20261122071537_content_policy_prerequisite.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/migrations/20261122071538_kol_ai_admin_knowledge_hub_v1.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/migrations/20261122073611_sync_auth_email_for_account_security.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/migrations/20261122091114_kol_ai_updated_by_fk_indexes.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/migrations/20261125074203_kol_blocked_jwt_direct_data_guard_v1.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/migrations/20261125074710_kol_blocked_jwt_privileged_rpc_guard_v1.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/migrations/20261125101500_kol_privileged_mfa_postgrest_gate_v1.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/migrations/20261125173735_kol_managed_access_atomic_v1.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/migrations/20261125174241_kol_managed_invite_atomic_v1.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/migrations/20261126133626_kol_room_moderation_guarded_v1.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/migrations/20261130071719_kol_partner_room_write_atomic_v1.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/000_RUN_ORDER.md` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/001_initial_schema.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/002_rls_policies_draft.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/003_seed_demo_data_draft.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/003_seed_demo_data_draft_FIXED.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/004_minimal_additive_catalog_fields_DRAFT_NOT_APPLIED.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/005_security_hardening_DRAFT_NOT_APPLIED.sql` | есть | 20260924060622: candidate_overlap_not_sql_verified | NOT VERIFIED |
| `supabase/schema/005_security_hardening_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/005a_partner_policy_scope_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/006_rls_policy_completion_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/006_rls_policy_completion_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/006a_audit_log_write_lockdown_DRAFT_NOT_APPLIED.sql` | есть | 20261007131749: candidate_overlap_not_sql_verified | NOT VERIFIED |
| `supabase/schema/006a_audit_log_write_lockdown_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/006b_rls_initplan_scope_hardening_DRAFT_NOT_APPLIED.sql` | есть | 20261007130525: candidate_overlap_not_sql_verified | NOT VERIFIED |
| `supabase/schema/006c_transaction_entrypoint_lockdown_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/006d_api_role_privilege_hardening_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/006d_api_role_privilege_hardening_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/006e_public_booking_inventory_read_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/006e_public_booking_inventory_read_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/006f_authenticated_read_acl_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/006f_authenticated_read_acl_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/007_booking_transaction_core_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/007_booking_transaction_core_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/007a_booking_direct_write_lockdown_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/007a_booking_direct_write_lockdown_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/007b_booking_idempotency_serialization_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/007b_booking_idempotency_serialization_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/007c_booking_temporal_hardening_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/007c_booking_temporal_hardening_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/008_order_transaction_core_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/008_order_transaction_core_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/008a_order_idempotency_payload_hardening_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/008a_order_idempotency_payload_hardening_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/008b_client_transaction_role_scope_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/008b_client_transaction_role_scope_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/0090_catalog_media_bucket_PRODUCTION_PREACTION.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/009_catalog_media_storage_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/009_catalog_media_storage_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/009a_media_uploaded_by_fk_index_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/009a_media_uploaded_by_fk_index_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/010_fk_index_baseline_DRAFT_NOT_APPLIED.sql` | есть | 20261007130434: candidate_overlap_not_sql_verified | NOT VERIFIED |
| `supabase/schema/010_fk_index_baseline_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/011_payment_integrity_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/011_payment_integrity_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/011a_payment_event_replay_conflict_guard_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/011b_payment_projection_hardening_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/011b_payment_projection_hardening_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/011c_payment_service_role_acl_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/011c_payment_service_role_acl_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/012_delivery_lifecycle_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/012_delivery_lifecycle_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/012a_delivery_assignment_consistency_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/012b_delivery_role_consistency_hardening_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/012b_delivery_role_consistency_hardening_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/012c_courier_active_delivery_read_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/012c_courier_active_delivery_read_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/013_partner_booking_lifecycle_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/013_partner_booking_lifecycle_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/014_partner_availability_runtime_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/014_partner_availability_runtime_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/015_partner_order_lifecycle_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/015_partner_order_lifecycle_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/016_partner_stop_runtime_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/016_partner_stop_runtime_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/017_partner_catalog_availability_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/017_partner_catalog_availability_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/018_admin_catalog_moderation_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/018_admin_catalog_moderation_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/019_partner_catalog_write_runtime_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/019_partner_catalog_write_runtime_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/020_admin_catalog_governance_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/020_admin_catalog_governance_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/020a_catalog_category_active_guard_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/020a_catalog_category_active_guard_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/020b_category_scope_reference_guard_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/020b_category_scope_reference_guard_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/021_client_support_runtime_DRAFT_NOT_APPLIED.sql` | есть | 20260924061357: candidate_overlap_not_sql_verified | NOT VERIFIED |
| `supabase/schema/021_client_support_runtime_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/022_admin_support_lifecycle_DRAFT_NOT_APPLIED.sql` | есть | 20260924061403: candidate_overlap_not_sql_verified | NOT VERIFIED |
| `supabase/schema/022_admin_support_lifecycle_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/023_client_profile_runtime_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/023_client_profile_runtime_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/023_client_stay_booking_atomic_APPLIED_STAGING.sql` | нет | 20260928065214: candidate_overlap_not_sql_verified | NOT VERIFIED |
| `supabase/schema/024_support_policy_consolidation_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/024_support_policy_consolidation_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/025_client_onboarding_atomic_DRAFT_NOT_APPLIED.sql` | есть | 20261007190013: candidate_overlap_not_sql_verified | NOT VERIFIED |
| `supabase/schema/025_client_onboarding_atomic_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/026_partner_inventory_publish_DRAFT_NOT_APPLIED.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/026_partner_inventory_publish_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/027_public_intake_payload_DRAFT_NOT_APPLIED.sql` | есть | 20260925051259: candidate_overlap_not_sql_verified | NOT VERIFIED |
| `supabase/schema/027_public_intake_payload_VERIFY.sql` | есть | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/028_admin_intake_pickup_order_link_DRAFT_NOT_APPLIED.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/028_admin_intake_pickup_order_link_VERIFY.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/029_verified_client_intake_claim_DRAFT_NOT_APPLIED.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/029_verified_client_intake_claim_VERIFY.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/030_approved_delivery_tariff_quote_DRAFT_NOT_APPLIED.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/030_approved_delivery_tariff_quote_VERIFY.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/031_shared_atomic_order_core_DRAFT_NOT_APPLIED.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/031_shared_atomic_order_core_VERIFY.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/032_admin_confirm_intake_order_DRAFT_NOT_APPLIED.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/032_admin_confirm_intake_order_VERIFY.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/033_public_intake_atomic_rate_limit_DRAFT_NOT_APPLIED.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/033_public_intake_atomic_rate_limit_VERIFY.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/045_admin_room_lifecycle_DRAFT_NOT_APPLIED.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/045_admin_room_lifecycle_VERIFY.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |
| `supabase/schema/combined_manual_setup.sql` | нет | нет привязки в ledger 22.11 | NOT VERIFIED |

| Историческая запись | Классификация | Кандидат | SQL equality |
|---|---|---|---|
| 20260924060622 security_hardening_phase1_20260924 | candidate_overlap_not_sql_verified | supabase/schema/005_security_hardening_DRAFT_NOT_APPLIED.sql | NOT VERIFIED |
| 20260924060745 auth_profile_rls_minimal_20260924 | source_unresolved | не найден | NOT VERIFIED |
| 20260924061353 mvp_support_read_rls_20260924 | source_unresolved | не найден | NOT VERIFIED |
| 20260924061357 client_support_runtime_20260924 | candidate_overlap_not_sql_verified | supabase/schema/021_client_support_runtime_DRAFT_NOT_APPLIED.sql | NOT VERIFIED |
| 20260924061403 admin_support_lifecycle_20260924 | candidate_overlap_not_sql_verified | supabase/schema/022_admin_support_lifecycle_DRAFT_NOT_APPLIED.sql | NOT VERIFIED |
| 20260925051259 public_intake_requests_mvp_20260925 | candidate_overlap_not_sql_verified | supabase/schema/027_public_intake_payload_DRAFT_NOT_APPLIED.sql | NOT VERIFIED |
| 20260925051615 temporary_auth_bootstrap_token_store_20260925 | source_unresolved | не найден | NOT VERIFIED |
| 20260925051647 remove_unused_auth_bootstrap_token_store_20260925 | source_unresolved | не найден | NOT VERIFIED |
| 20260925052929 harden_public_intake_validation_20260925 | source_unresolved | не найден | NOT VERIFIED |
| 20260925053800 restore_audited_admin_intake_lifecycle_20260925 | source_unresolved | не найден | NOT VERIFIED |
| 20260928065214 client_stay_booking_atomic_v1 | candidate_overlap_not_sql_verified | supabase/schema/023_client_stay_booking_atomic_APPLIED_STAGING.sql | NOT VERIFIED |
| 20261007130434 010_fk_index_baseline | candidate_overlap_not_sql_verified | supabase/schema/010_fk_index_baseline_DRAFT_NOT_APPLIED.sql | NOT VERIFIED |
| 20261007130525 006b_rls_initplan_scope_hardening | candidate_overlap_not_sql_verified | supabase/schema/006b_rls_initplan_scope_hardening_DRAFT_NOT_APPLIED.sql | NOT VERIFIED |
| 20261007131749 006a_audit_log_write_lockdown | candidate_overlap_not_sql_verified | supabase/schema/006a_audit_log_write_lockdown_DRAFT_NOT_APPLIED.sql | NOT VERIFIED |
| 20261007133920 order_booking_auth_uid_initplan_hardening | source_unresolved | не найден | NOT VERIFIED |
| 20261007190013 client_onboarding_atomic_20261008 | candidate_overlap_not_sql_verified | supabase/schema/025_client_onboarding_atomic_DRAFT_NOT_APPLIED.sql | NOT VERIFIED |
| 20261007193325 support_queue_admin_read_20261008 | source_unresolved | не найден | NOT VERIFIED |
| 20261119132246 kol_verified_runtime_20261119_no_storage_object_policy | candidate_overlap_not_sql_verified | ops/release-sql/kol-production-runtime-delta-20261119.sql | NOT VERIFIED |
| 20261120061152 courier_delivery_issue_read_access | versioned_repo_file | supabase/migrations/20261120061152_courier_delivery_issue_read_access.sql | NOT VERIFIED |
| 20261120063622 admin_delivery_issue_lifecycle | versioned_repo_file | supabase/migrations/20261120063622_admin_delivery_issue_lifecycle.sql | NOT VERIFIED |
| 20261120070116 courier_issue_insert_validation | versioned_repo_file | supabase/migrations/20261120070116_courier_issue_insert_validation.sql | NOT VERIFIED |
| 20261121062534 kol_finance_analytics_read_v1_20261121 | candidate_overlap_not_sql_verified | ops/release-sql/kol-finance-analytics-read-v1-20261121.sql | NOT VERIFIED |
| 20261121065239 kol_046a_content_ads_core_20261121 | candidate_overlap_not_sql_verified | ops/release-sql/kol-content-admin-core-20261121.sql | NOT VERIFIED |
| 20261121065247 kol_046b_verified_reviews_20261121 | candidate_overlap_not_sql_verified | ops/release-sql/kol-verified-reviews-20261121.sql | NOT VERIFIED |
| 20261121065256 kol_046c_content_publish_actions_20261121 | candidate_overlap_not_sql_verified | ops/release-sql/kol-content-publish-rpc-20261121.sql | NOT VERIFIED |
| 20261121065656 kol_046d_public_rls_column_privacy_20261121 | candidate_overlap_not_sql_verified | ops/release-sql/kol-public-api-privacy-20261121.sql | NOT VERIFIED |
| 20261121070434 kol_046e_review_insert_audit_20261121 | candidate_overlap_not_sql_verified | ops/release-sql/kol-review-insert-audit-20261121.sql | NOT VERIFIED |
| 20261121070651 kol_046f_paid_ad_identity_lock_20261121 | candidate_overlap_not_sql_verified | ops/release-sql/kol-ad-payment-immutability-20261121.sql | NOT VERIFIED |
| 20261121072219 kol_047_commission_terms_preview_20261121 | candidate_overlap_not_sql_verified | ops/release-sql/kol-finance-contract-settlement-preview-v1-20261121.sql | NOT VERIFIED |
| 20261121074742 kol_048_verified_double_entry_recognition_20261121 | candidate_overlap_not_sql_verified | ops/release-sql/kol-double-entry-recognition-ledger-20261121.sql | NOT VERIFIED |
| 20261121075329 kol_049_immutable_finance_request_approval_20261121 | candidate_overlap_not_sql_verified | ops/release-sql/kol-finance-request-approval-workflow-20261121.sql | NOT VERIFIED |
| 20261121090729 kol_050_owner_cost_accrual_reversal_20261121 | candidate_overlap_not_sql_verified | ops/release-sql/kol-owner-cost-accrual-reversal-v1-20261121.sql | NOT VERIFIED |
| 20261121092224 kol_051_operations_analytics_20261121 | candidate_overlap_not_sql_verified | ops/release-sql/kol-operations-analytics-v1-20261121.sql | NOT VERIFIED |
| 20261121092846 kol_052_stay_review_listing_id_20261121 | candidate_overlap_not_sql_verified | ops/release-sql/kol-stay-review-listing-id-20261121.sql | NOT VERIFIED |
| 20261121153446 kol_legacy_booking_audit_key_unique_20261121 | candidate_overlap_not_sql_verified | ops/release-sql/kol-legacy-booking-audit-key-unique-20261121.sql | NOT VERIFIED |

| ops-файл | Назначение |
|---|---|
| `ops/KOL_PRIVILEGED_MFA_ACTIVATION_RUNBOOK.md` | runbook/gate |
| `ops/cloud/PRODUCTION_CUTOVER_GATE.json` | runbook/gate |
| `ops/cloud/PRODUCTION_CUTOVER_GATE.md` | runbook/gate |
| `ops/migration-reconciliation/kol-managed-ledger-20261122.json` | исторический ledger |
| `ops/production-baseline/README.md` | baseline/overlay/postflight; не изменять |
| `ops/production-baseline/kol-production-acl-parity-20261122.sql` | baseline/overlay/postflight; не изменять |
| `ops/production-baseline/kol-production-catalog-media-storage-20261122.sql` | baseline/overlay/postflight; не изменять |
| `ops/production-baseline/kol-production-column-acl-parity-20261122.sql` | baseline/overlay/postflight; не изменять |
| `ops/production-baseline/kol-production-postflight.sql` | baseline/overlay/postflight; не изменять |
| `ops/production-baseline/kol-production-preflight.sql` | baseline/overlay/postflight; не изменять |
| `ops/production-baseline/kol-schema-20261122.sql` | baseline/overlay/postflight; не изменять |
| `ops/release-sql/20261126032825_kol_stage2_fk_indexes_reviews_initplan.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/20261126043824_kol_booking_release_and_owner_cancel_v1.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/20261126052320_kol_finance_settlement_evidence_v1.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/20261126052340_kol_settlement_immutable_journal_lock_fix.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/20261126052808_kol_finance_documented_refund_adjustments_v1.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/RELEASE-20261126.md` | release SQL; не переигрывать вслепую |
| `ops/release-sql/kol-ad-payment-immutability-20261121.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/kol-ad-payment-manager-20261121.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/kol-auth-legacy-null-repair-20261122.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/kol-content-admin-core-20261121.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/kol-content-publish-rpc-20261121.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/kol-double-entry-recognition-ledger-20261121.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/kol-finance-analytics-read-v1-20261121.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/kol-finance-contract-settlement-preview-v1-20261121.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/kol-finance-request-approval-workflow-20261121.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/kol-legacy-booking-audit-key-unique-20261121.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/kol-legacy-booking-audit-key-unique-rollback-REVIEW_ONLY.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/kol-operations-analytics-v1-20261121.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/kol-owner-cost-accrual-reversal-v1-20261121.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/kol-production-runtime-delta-20261119.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/kol-public-api-privacy-20261121.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/kol-review-insert-audit-20261121.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/kol-site-visuals-storage-20261123.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/kol-stay-inventory-missing-day-failclosed-20261122.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/kol-stay-review-listing-id-20261121.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/kol-storage-owner-policies-20261120.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/kol-storage-owner-verify-20261120.sql` | release SQL; не переигрывать вслепую |
| `ops/release-sql/kol-verified-reviews-20261121.sql` | release SQL; не переигрывать вслепую |
| `ops/ubuntu/DATABASE_CUTOVER_PLAN.md` | локальная/историческая инфраструктура |
| `ops/ubuntu/KOL_SOURCE_PREFLIGHT_READONLY.sql` | локальная/историческая инфраструктура |
| `ops/ubuntu/LOCAL_OPERATIONS.md` | локальная/историческая инфраструктура |
| `ops/ubuntu/README.md` | локальная/историческая инфраструктура |
| `ops/ubuntu/compose.yaml` | локальная/историческая инфраструктура |
| `ops/ubuntu/kol-local-backup.service` | локальная/историческая инфраструктура |
| `ops/ubuntu/kol-local-backup.timer` | локальная/историческая инфраструктура |
| `ops/ubuntu/kol-local-health.service` | локальная/историческая инфраструктура |
| `ops/ubuntu/kol-local-health.timer` | локальная/историческая инфраструктура |
| `ops/ubuntu/live/README.md` | локальная/историческая инфраструктура |
| `ops/ubuntu/live/compose.yaml` | локальная/историческая инфраструктура |
| `ops/ubuntu/live/db/jwt.sql` | локальная/историческая инфраструктура |
| `ops/ubuntu/live/db/roles.sql` | локальная/историческая инфраструктура |
| `ops/ubuntu/live/historical-ledger-sha256.json` | локальная/историческая инфраструктура |
| `ops/ubuntu/live/migration-bundle.json.zlib` | локальная/историческая инфраструктура |
| `ops/ubuntu/preflight-readonly.sh` | локальная/историческая инфраструктура |
| `ops/ubuntu/ubuntu-cutover.env.example` | локальная/историческая инфраструктура |

Baseline SHA-256 из README: d5740eef4fa6bc8f76602900d22e6f856827ec308459c82a0175fc1ce87a6d7d. Schema-only источник; исторические тела не выдумывать. Cleanroom уже проверяет хеш, четыре delta, ACL/storage overlays; последующие миграции и release SQL сверять на disposable. Не применять все DRAFT.

## Runtime gate и env

VERCEL_ENV=production имеет приоритет; запрет demo в production, alcohol в любом окружении; production требует supabase, публичную конфигурацию, серверный service key, implementation-ready + env ready. Gate не меняем. Нет проверки точного project ref/соответствия ключа. Preflight дополнительно проверяет независимый HMAC. Ниже имена из .env.example и просмотренных runtime файлов; полный исходный scan NOT VERIFIED. Значения не читались.

| Имя | Класс |
|---|---|
| `ALCOHOL_MODULE_ENABLED` | server config |
| `DATA_SOURCE_MODE` | server config |
| `KOL_ASSISTANT_MODEL_ENABLED` | server config |
| `KOL_ASSISTANT_PREVIEW_ENABLED` | QA/CI |
| `KOL_ASSISTANT_STAFF_LIVE_ENABLED` | server config |
| `KOL_DEMO_ACCESS` | server config |
| `KOL_DEPLOYMENT_ENV` | server config |
| `KOL_INTAKE_IP_HMAC_KEY` | secret/server |
| `KOL_INTAKE_TRUSTED_IP_HEADER` | server config |
| `KOL_OPENAI_API_KEY` | secret/server |
| `KOL_OPENAI_MODEL` | server config |
| `KOL_PRODUCTION_RUNTIME_READY` | server config |
| `NEXT_PUBLIC_SITE_URL` | public |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | public |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | public |
| `NEXT_PUBLIC_SUPABASE_URL` | public |
| `SUPABASE_ANON_KEY` | secret/server |
| `SUPABASE_SERVICE_ROLE_KEY` | secret/server |
| `SUPABASE_URL` | server config |
| `VERCEL_ENV` | server config |

## Дополнение — этап 1, первая серия исправлений

| Пункт | Статус | Коммит | Фактический результат |
|---|---|---|---|
| 1.1 | OPEN / частичный PASS | c5a1e91da5da | node --test scripts/qa-photo-credits-network.test.mjs: RED missing helper; GREEN 1 pass, 0 fail. Внешние изображения изолированы только в QA. Browser suite/locale timeout NOT VERIFIED. |
| 1.2 | OPEN | нет | Проверка нового контракта манифеста и синтаксиса в временной папке PASS после локальной правки, но сохранение блока GitHub отклонено инструментом. Ветку не изменило. Disposable SQL/JWT NOT VERIFIED; Docker daemon и локальные server binaries недоступны. |
| 1.3 | OPEN / частичный PASS | 8cb12613ca65 | node --test scripts/qa-response-csp.test.mjs: RED missing helper; GREEN 3 pass, 0 fail. Browser/error HTTP QA расширен, полный прогон не подтверждён. HSTS includeSubDomains не включён: DNS не проверен. |
| 1.4 | OPEN / локальный PASS | 4655cf0ecb91 | node scripts/check-deployment-env-selftest.mjs: RED old preflight accepted Production URL in Preview; GREEN 21/21 PASS. URL/role/legacy ref guard, health не обращается к неправильному проекту. Opaque keys, живое окружение NOT VERIFIED. |
| 1.5 | OPEN / частичный PASS | 6c52b4a530eb | GitHub tree comparison: 21/21 protected blobs identical. node scripts/check-production-baseline.mjs rejected altered fixture: KOL_IMMUTABLE_BASELINE_TAMPER_REJECTED. CI hash guard добавлен; positive full checkout hash и полный cleanroom replay NOT VERIFIED. |

Не включать #193: staff-only scope текущего задания, исходный PR сохранён. Без merge, внешних интеграций, изменения gate и живых систем.

## Дополнение — этап 1, вторая серия исправлений

| Пункт | Статус | Коммит | Доказательство и остаток |
|---|---|---|---|
| 1.6 | OPEN / локальный PASS | 14b5a5e24e2b | 2/2 node tests: missing/malformed journal rows rejected; empty distinct from unavailable; settlement totals reconciled; direct owner guard on recognize. DB-backed runtime and all finance screens NOT VERIFIED on new HEAD. |
| 1.7 | OPEN / локальный PASS | 9ebdfb19e259 | 3/3 mocked-fetch tests. Staff-only gate retained, model disabled without opt-in; only controlled search vocabulary and projected published/public article snippets, no raw contacts/links/numbers. Unknown vocabulary falls back locally. Privacy draft RU/KG/EN requires legal review and Kyrgyz native review. Cannot guarantee a generic word never coincides with a person's name. |
| 1.8 / 3.4 | OPEN / локальный PASS | c375497ae44b | 2/2 tests: generic email response for success/error/429/transport; bounded credentials input; production self-registration blocked in action and page. Provider rate-limit configuration, timing enumeration, direct Auth endpoints and all public APIs NOT VERIFIED. |
| 1.1 (earlier series) | partial PASS | 7b509f448b84 | 12/12 workflow success; cloud-auth-qa, cloud-delivery-e2e, authorized-visual-qa, authorized-design-screenshots, real-source-proof skipped. No claim of live proof. |

1.2 remains OPEN: prior tool rejected saving migration-plan block; disposable SQL execution not confirmed. No retry bypass, no immutable SQL changes. 1.9/1.10 still OPEN. No live actions.

## Дополнение — этап 1, третья серия

- 798e83928fc2: 2/12 workflows PASS; 10 FAIL. KOL CI run 46626957982: typecheck TS1501 in model-request.ts; public/docker builds orphaned reviewed translation key. Исправления f26d7eec9be87: Unicode RegExp constructor без изменения ES5 target; 1446 совпадающих EN/KY ключей, заменена точная строка, удалены дубли. Model privacy 3/3 local PASS; full TypeScript/build NOT VERIFIED.
- 1.9 OPEN / partial PASS: run 46626957982 audit prod 0; full 7 moderate, no high/critical. Lock inventory 385 records, 64 non-dev, all declare licenses. Inventory docs/KOL_DEPENDENCY_INVENTORY_20261201.md; CI CycloneDX generation configured, artifact pending. No forced dependency upgrade. Docker USER kol, image digest NOT VERIFIED.
- 1.10 OPEN: fixed the identified orphaned phrase; full locale browser matrix pending. KG native review not performed.

## Дополнение — этап 1, четвёртая серия

- HEAD 09060f995e06e5e339211921a2fab286590c14b1: 12/12 workflows success. KOL CI run 46629311446 verify PASS; cloud-auth-qa, cloud-delivery-e2e, authorized-visual-qa skipped. TypeScript and complete release-source PASS. Public image credit DOM tests PASS with external availability NOT VERIFIED.
- 1.2 partial PASS: run 46629311762: "Partner room signed JWT scope, replay and direct DML denial: PASS"; "Partner room browser create / update / submit: PASS". Existing local runner already applies immutable versioned migration after historical staging order. Manifest declaration still OPEN (earlier tool write rejection, not retried).
- 1.5 partial PASS: baseline SHA-256 d5740eef4fa6bc8f76602900d22e6f856827ec308459c82a0175fc1ce87a6d7d verified in release-source. Run 46629311606 private restore/import, exact identity, refusal nonempty target, unchanged keys and closed API PASS; separate runtime JWT/RLS, signed Storage URLs, restart persistence PASS. This is isolated private baseline, not current full Production backup restore.
- 1.9 partial PASS: CycloneDX SBOM full 380 components / production 56 components; artifact 15478951745 in run 46629311446. 0 production vulnerabilities, 7 moderate dev graph; Docker build success. Licenses notices and base digest still OPEN.
- 1.10 local PASS: run 46629311468 matrix 121 routes, checked 242, desktop/mobile, locales ru/en/ky, flagged/fatal/reviewedFailures 0; exact phrases 1446. Authorized hosted and native Kyrgyz review remain NOT VERIFIED.
- 1.7: commit a8d50690a911 includes staff-only workspace and model configuration badge from #192 in single #194, preserving privacy helper and consent. No external model activation; no client mode from #193. Unknown channel count now "—" rather than 0. 101 matching AI EN/KY source keys checked. New exact HEAD CI pending.

No merge, changes to protected migration or baseline, secrets, hosted settings or other projects. Stage 1 remains OPEN; preserve successful evidence and do not label skipped checks as passed.

## Этап 1 — очередной блок

- 1.8: 033cee75d038 — ранее выданная email-ссылка не обходит запрет саморегистрации в Production через callback; проверка также в серверном completeClientOnboarding. Existing role and account/security callback paths retained. /profile-required offers operator contact in manual mode. SentinelX isolated node --test scripts/qa-public-auth-response.test.mjs: 3/3 PASS (new guard test red on previous source). Direct public Auth signup, authenticated onboarding RPC grants and provider rate limits remain NOT VERIFIED; old SQL was not modified and no provider settings touched. App guard alone is not database-side enforcement.
- 1.9: c4d564fb03d5 — npm registry metadata confirms typescript-eslint 8.74.0 compatible peer ranges for existing ESLint/TS. Isolated npm install --package-lock-only --ignore-scripts --no-audit --no-fund --save-dev --save-exact typescript-eslint@8.74.0; npm audit --package-lock-only --audit-level=moderate --json: info 0, low 0, moderate 0, high 0, critical 0, total 0. New transitive minimatch 11.0.10, @isaacs/nonrecursive-glob-match 1.1.0 BlueOak-1.0.0 confirmed dependency; checked all changed non-root records dev=true, integrity present, registry.npmjs.org, no removed packages or non-dev changes. Lock cb57e86375bcf2d846d458465c220dbaf2c71119, 386 records, 64 non-dev. Full npm ci, build, lint and regenerated SBOM pending new exact HEAD CI. No forced upgrade. 
- 1.2/1.5 still OPEN: prior manifest write rejected; no workaround or modification of immutable SQL. New exact SHA full CI and direct role/runtime checks not yet confirmed. 

## Этап 1 — следующий рабочий блок: подтверждение аудита и корректные статусы интерфейса

- HEAD bf715f31e12b211904a47ebac052734ac63ccbab: KOL CI run 46635315213 job 142600216143 verify success; npm ci, installed production/full audits all 0 vulnerabilities; SBOM 381 full/56 production components, artifact 15480198461. Reviewed RU/EN/KG 1447 phrases PASS, baseline hash PASS. Docker 46635315259, Public Flows 46635315423, Persistent Infrastructure 46635315465, Persistent Migration Proof 46635315126 success. At observation 5 workflows success, 7 in progress; hosted cloud auth/delivery/authorized visual skipped. Do not transfer final proof to new SHA.
- 1.10 / preliminary stage 3 UI consistency: 81857cd332f6394ab6744c9356249fdb0ed60eed — Partner booking detail no longer infers completed intermediate history from current status. Displays only stored booking status and localized status description. No DB/history changes. Checkout explains the existing single-partner, single-item-type order constraint; existing validation remains intact; RU/KG/EN source dictionaries updated. Five targeted source contract checks PASS, matching exact dictionaries 1454 keys. Browser/runtime and full CI on this SHA NOT VERIFIED. 
- 1.2 migration manifest still OPEN; prior save operation rejected, not bypassed. Existing immutable migration, baseline and historical execution plan untouched. Full cleanroom reconstruction/current Production restore NOT VERIFIED; no live access. Stage 1 remains open; commercial launch not approved. No new requirements.

## Следующий блок — исправление браузерного сценария и изолированный cleanroom

HEAD 0e36a953fe1d78ecad1a95d3a5ccdef9ba56dd37: 11/12 workflows success; Public Flows failure (run 46635963268/job 142602564665) at line 220: locator.inputValue timed out waiting for old placeholder. New checkout copy was correct; stale test selector was not. Replaced locator with stable element ID checkout-requested-items; kept transferred catalogue item assertion, form submission and mock fail-closed checks unchanged. New full browser run pending.

Existing KOL Production Cleanroom Schema Rehearsal workflow was restricted to historical release branch. Added only fix/kol-completion-20261201 to its existing push branch list, preserving path filters, pinned CLI, permissions contents:read, local-only DB, script and baseline unchanged. It runs the existing schema-only recovery of 22 November (four reviewed deltas plus ACL and storage overlays), not an actual current Production backup or full replay of subsequent SQL. New run pending. No hosted credentials or secrets are passed to this workflow. Prior release SQL and immutable baseline/migrations unchanged. Staging manifest edit remains OPEN after prior tool rejection. No automatic merge or deploy requested.

## Этап 1 — подтверждение предыдущего рабочего блока; подготовка 2.2 и 2.6

- 66cc65b6bd489b6bc66a80cfa37605c48f7ee90a: 12/12 pull_request workflows success, включая Public Flows run 46638082402; исправление селектора формы подтверждено. CI 46638082390; Docker 46638082398; Persistent Infrastructure 46638082678; Visual QA 46638082430; Local Supabase 46638082379. Hosted cloud-auth/delivery/authorized visual не считать подтверждёнными.
- Отдельный push workflow 46638072570, exact SHA 66cc65b6: cleanroom success. Log: kol-schema-20261122.sql OK, KOL_PRODUCTION_EMPTY_TARGET_PREFLIGHT_PASS, KOL_PRODUCTION_EMPTY_APP_SCHEMA_POSTFLIGHT_PASS, KOL_PRODUCTION_ACL_PARITY_POSTFLIGHT_PASS, KOL_PRODUCTION_PRIVATE_STORAGE_POSTFLIGHT_PASS, KOL_CLEANROOM_APPLICATION_SCHEMA_REPLAY_PASS tables=72 qa_users_imported=0. Закрыта проверка восстановления исторического baseline + четыре delta и overlays; последующие release SQL/managed migrations и полный актуальный replay NOT VERIFIED. Манифест staging остаётся OPEN; предыдущую отклонённую запись не обходили.
- 2.2: существующий Production encrypted recovery, run 46337708446 attempt 2, jobs production-source-restore 142384677523, production-connection-check 142384680258, recovery-source-contract 142384747097 — success. Artifact 15450992850 (189824 bytes, created 2026-12-01 03:58:48 UTC / 09:58:48 Bishkek, expiry 2026-12-31 03:58:47 UTC, not expired at observation). Logs: KOL_PRODUCTION_STORAGE_CAPTURE_PASS objects=0 bytes=0; KOL_STORAGE_OFF_TARGET_VERIFY_PASS objects=0 bytes=0; RESTORE REHEARSAL PASS: schema fingerprints and critical application/Auth/Storage metadata counts match the source backup baseline; KOL Production encrypted source backup and disposable restoration: PASS. Actual recovery of source snapshot proven by historical run; no present-day live comparison, no proof for nonempty Storage, no new backup triggered. Artifact metadata and CI logs only; no artifact decrypted, keys or live DB accessed.
- 2.6: /api/health now includes full releaseSha only for a valid 40-character Git SHA; legacy commit remains its 12-character prefix. Readiness semantics unchanged: operationalReadiness not_verified; roleSessions/transactionRpcs not_checked. Existing isolated HTTP regression checks full+short identity and blocked status. Syntax/source contract verified; new build and runtime pending.

### Оставшиеся действия этапа 2 (по существующим runbooks, без изменения gate)
1. Зафиксировать current release SHA и previous rollback deployment только по разрешённым доказательствам. После разрешённой публикации владелец сверяет HTTP 200, releaseSha с точным опубликованным SHA, dataSourceMode=supabase, environment=production, demoAccessEnabled=false, databaseConnectivity=reachable; health не доказывает реальные операции.
2. Использовать существующие qa-cloud-auth-roles.mjs и qa-cloud-delivery-e2e.mjs только через предусмотренный доверенный QA workflow с отдельным разрешением; требовать QA_AUTH_FINAL PASS 4/4 и QA_DELIVERY_FINAL PASS + cleanup. Не переносить QA данные в Production.
3. Перед релизом сверить актуальность уже существующего зашифрованного recovery artifact. Повторный backup только при необходимости и разрешённом source; реальное содержимое Storage отдельно при наличии файлов.
4. Контроль публичной заявки и повторного request ID в согласованном изолированном окружении; exact fixture ID cleanup, не создавать реальный заказ/платёж. DNS/HTTPS/mail: использовать существующий ops/cloud/PRODUCTION_CUTOVER_GATE.md и сверить актуальные DNS/MX/SPF/DKIM/DMARC перед любым переключением; не использовать исторический текст как текущий факт.
5. Gate canary остаётся неизменным. Требования 2.1/2.3/2.4 и актуальность 2.2 остаются NOT VERIFIED. No live changes, no merge, no paid integrations, no modifications of immutable baseline or migrations.

## Очередной рабочий блок — существующая очередь поддержки (3.2)

Previous HEAD 9f1e5813b6702129821296db0b80a3d9b91c40fa: at observation 9 success / 1 unsuccessful / 2 pending of 12 pull_request workflows. KOL Visual QA: in_progress (46640939586); KOL Ubuntu Docker Build: success (46640939944); KOL Persistent Migration Proof: success (46640939149); KOL Client Support Runtime: success (46640939274); KOL Local Supabase Staging Smoke: in_progress (46640939122); KOL Persistent Infrastructure: success (46640939209); KOL Client Profile Runtime: success (46640939198); KOL Public Flows: success (46640939160); KOL CI: success (46640939418); KOL Partner Catalog Write Runtime: success (46640939273); KOL Admin Support Runtime: success (46640939226); KOL Admin Catalog Governance Runtime: cancelled (46640939321). Skipped hosted jobs remain NOT VERIFIED.
Commit d302aa859be94ec0843ec03e30433ac64b9b75fd: support queue filters by exact ticket UUID and known status (open/in_progress/resolved/closed). Filters applied to authenticated database query BEFORE ordering and limiting to 100. Invalid or repeated parameters do not broaden results. Default remains latest 100; exact lookup can find earlier tickets. Existing action/quote redirect ticket parameter keeps selected ticket visible. Existing requireAdmin, support_admin/super_admin mutation role checks and RLS/RPC unchanged. Translated filter UI RU/KG/EN. Existing isolated Admin Support browser scenario extended to check selected ID, mismatching status and invalid lookup; not run on this commit yet. SentinelX pure parser test and JS syntax check: KOL_SUPPORT_QUEUE_FILTER_CONTRACT_PASS. Full CI and UI verification pending. No new schema or data, no changes to Production or other projects.

Stage 1 migration manifest remains OPEN (prior rejected write not bypassed), historical cleanroom PASS does not prove replay of every later migration. Stage 2 live acceptance remains NOT VERIFIED under approved restrictions. Do not change gate canary or merge without explicit written approval. Stage 3 queue improvement made while those blockers remain recorded; this is not a claim that earlier stages are complete.

## Очередной блок — достоверные статусы заказов и показатели бронирования

- Previous HEAD e8317900d0bfa7dd101cd0fbb0f11d51d4460d85: all 12 pull_request workflows success. Admin Support Runtime 46641558279 logs confirm "Admin browser support exact ID/status filters: PASS", "KOL ONE ORIGINAL ANONYMOUS TICKET -> VERIFIED CLIENT -> OPERATOR PRICE/ORDER -> PARTNER -> DISPATCHER -> COURIER DELIVERED: PASS", and local browser/RPC/DB runtime PASS. This is isolated local acceptance, not live customer transactions.
- Commit 8c1c0e31a5a3f9cd016cbd6cb280835659221556: removed inferred status history from client order detail; stored status displayed, existing aliases preserved in shared OrderStatusBadge, unrecognized status no longer defaults to new. Client order list/detail distinguish empty result from unavailable data. Admin bookings five counters display em dash on unavailable read, rather than misleading zero; actual empty result remains zero. RU/KG/EN dictionary updated. No status transition rules, payments, RPC, database or design changes. Existing release safety checks extended. SentinelX source contract and JS syntax check PASS: KOL_ORDER_AND_BOOKING_DISPLAY_CONTRACT_PASS. Full browser/CI on new SHA NOT VERIFIED.
- Stage 1 migration manifest remains OPEN; rejected write has not been bypassed. Stage 2 live acceptance remains NOT VERIFIED, canary decision unchanged. Stage 3 existing customer/admin screens improved without asserting earlier stages are fully closed. No merge or hosted changes.

## Этап 1.6 / 3.3 — контроль предварительных финансовых отчётов и кабинета партнёра

Previous SHA c2aba2e93069277ba4a8251fc8bbf87c195e58c4: KOL Persistent Migration Proof: success (46644493144); KOL Public Flows: success (46644492727); KOL Ubuntu Docker Build: success (46644492726); KOL Client Profile Runtime: success (46644492698); KOL Persistent Infrastructure: success (46644492775); KOL CI: success (46644492845); KOL Partner Catalog Write Runtime: success (46644492767); KOL Admin Catalog Governance Runtime: in_progress (46644493131); KOL Admin Support Runtime: success (46644492674); KOL Client Support Runtime: success (46644492617); KOL Local Supabase Staging Smoke: in_progress (46644492713); KOL Visual QA: cancelled (46644493039). Do not attribute previous CI to new code; cancelled/skipped are not PASS.
Commit c0580ff507116498749db14bebb38008e5b361ba: inspected immutable SQL ops/release-sql/kol-finance-contract-settlement-preview-v1-20261121.sql. Existing preliminary finance report validator now checks Asia/Bishkek, non-posting counter=0, all eleven nonnegative integer counters, bounds against subjects, eligible vs completed/verified rows, unique ISO-shaped currency rows, valid cent-scale nonnegative amounts, fee/allocation/receivable limits and total eligible count. Empty valid result is distinct from unavailable malformed result. Scope and period checks, bank confirmation null fields and existing role guards preserved. No changes to SQL, payment logic or live data. Partner booking page now shows four dashes on failed read; verified empty list remains zero.
SentinelX RED: preview validation absent; GREEN node --test scripts/qa-finance-report-validation.test.mjs: 3 pass, 0 fail, including valid empty and twelve malformed preview cases. KOL_PARTNER_BOOKING_UNAVAILABLE_COUNTERS_PASS (four source markers). Full checkout and finance UI runtime on new SHA pending CI. Existing SQL/migrations and approved design unchanged. Stage 1 manifest still OPEN after earlier rejected write; full live acceptance not performed. No merge/deployment or other projects.

## Этап 2 — подготовка действий владельца (2.4–2.6)

Previous SHA 801c395f9751b76aab4669df1b8e923a8220054b: 12/12 workflows success (CI 46645835108, Visual 46645835389, Client Support 46645835380, Docker 46645834934, Public Flows 46645835150, Admin Catalog 46645834909, Local Supabase 46645835428, Partner Catalog 46645835442, Client Profile 46645834907, Persistent Infrastructure 46645834925, Migration Proof 46645835161, Admin Support 46645835178). Hosted skipped tests not claimed as verified.
2.6 commit ae0c31a28a2401452591e55b73837b120b4d25ee: scripts/check-release-health.mjs + scripts/qa-release-health.test.mjs, integrated into check:release-behavior. RED module missing; GREEN node --test scripts/qa-release-health.test.mjs 3/3 PASS. Mocked HTTPS GET checks exact SHA/environment, runtime/data source, rejects redirects/401/403/stale/mock/unreachable. No real requests, no credentials, does not claim operational readiness.
2.4 and 2.5: docs/KOL_OWNER_CUTOVER_RUNBOOK_20261201.md prepared from current gate, deployment-safety, backup workflow and trusted-trigger source. Includes DNS export/TTL/mail verification/rollback, proposed gate changes and ordered owner actions, not executed. 2.1 current trusted guard excludes #194; no live authorization or guard relaxation. 2.3 exact-ID cleanup not yet evidenced. Production current config, DNS, SMTP, QA real JWT, complete migration replay and final CI remain NOT VERIFIED. Existing gate/production/QA/immutable SQL unchanged. NO-GO.

## Проверка миграций в изолированной базе

На коммите `4aca5e7e6472829e8a74a63f83d47e5f16280316` пункт 1.2 подтверждён для локальной среды. Манифест `supabase/staging/partner-room-runtime.json` задаёт миграцию комнаты после исторического плана из 44 шагов. Проверка постоянного пакета прошла ([Migration Proof](https://github.com/stvelikiy-star/kol-travel-platform/actions/runs/46655874769)). Проверены создание, редактирование и отправка комнаты партнёром из браузера, повтор запроса и ограничения доступа ([Partner Catalog Write](https://github.com/stvelikiy-star/kol-travel-platform/actions/runs/46655874904)).

Пункт 1.5 подтверждён для схемы от 22 ноября, четырёх базовых дополнений, семи последующих версионных миграций и пяти SQL-файлов релиза от 26 ноября. Изолированная проверка зафиксировала 72 таблицы на этапе исходной схемы и ноль импортированных пользователей QA, затем успешно применила все 12 последующих файлов ([журнал восстановления](https://github.com/stvelikiy-star/kol-travel-platform/actions/runs/46655864745)). Восстановление актуальной резервной копии с данными и объектами Storage остаётся открытым.

Проверка резервной копии за 1 декабря уточняет предыдущую запись. [Плановое восстановление Production](https://github.com/stvelikiy-star/kol-travel-platform/actions/runs/46616004148) выполнено на `main` (`69c356d8`), старт в 15:23 по Бишкеку. Задание создания зашифрованной копии, независимого восстановления в одноразовую базу и загрузки архива завершилось успешно. Отпечатки схемы и контрольные количества записей приложения, Auth и метаданных Storage совпали с источником. Состояние Storage на момент снимка — 0 объектов, 0 байт. Восстановление содержимого непустого файла этим запуском не проверялось. Снимок относится к работающей версии от 1 декабря, а проверка новых миграций PR — к отдельному запуску выше.
