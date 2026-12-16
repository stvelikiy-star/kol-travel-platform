# KÖL — current status

Updated: 2026-12-15 (Asia/Bishkek)
Development line: `main`
Latest merge: PR #208 — `3256cab510407ce7fb0bf9d3e5943548dabb650d`
Previous merge: PR #207 — `deb698723adae1fcf20b918023a2147a29e1f6a2`
Release decision: **NO-GO for public/commercial launch**. No Production change was made by this work.

## Development and CI
- PR #204, `docs: add KÖL agent rules and status record`, merged after the owner's written approval.
- PR #204 head SHA: `a496494b6275f807b9181357b820f38c816e2e37`; all 14 PR workflows on that exact head succeeded. KOL CI #1762 / run **49260666000** and Visual QA #1528 / run **49260665620** passed; Vercel status was success for staging.
- Admin Support Runtime run **49260665664** initially failed before tests because the hosted runner received HTTP 403 fetching the Microsoft Ubuntu package index. The failed job was rerun and passed. Workflow definitions and checks were unchanged.
- On PR #204 merge commit, KOL CI run **49262129422** and Persistent Infrastructure run **49262129407** passed. Vercel status was success for staging. Complete main workflow inventory: **НЕ ПРОВЕРЕНО**.
- PR #205 changed only this file and merged after written approval. Head SHA `5dc7249383e2b037eda3d741b8e21204afc3fd43`; all 12 triggered PR workflows succeeded, including KOL CI **49269077623**, Visual QA **49269077646**, and Vercel staging.
- Public Flows run **49269077597** first failed before tests because of HTTP 403 fetching the Microsoft Ubuntu package index; rerun passed. Workflow definitions and checks were unchanged.
- On PR #205 merge commit `e20c0ad9f7e89e955b945cebe84c37cdde779c9a`, KOL CI **49273328798** and Persistent Infrastructure **49273328828** passed; Vercel staging status succeeded.
- PR #206 changed only this file and merged after separate written approval. Head SHA `73deb14cb8e7eda8bf12b7508ed075e845869928`; all 12 triggered PR workflows succeeded, including KOL CI **49275610136**, Visual QA **49275610177**, and Vercel staging.
- On PR #206 merge commit `247c491fdb4f8031dda71f2c5325415f1d34b80a`, KOL CI **49280252093** and Persistent Infrastructure **49280252109** passed; Vercel staging status succeeded.
- PR #207 changed only this file and merged after separate written approval. Head SHA `2d48a5a84d846c8514bdfe4be52195289d71f475`; all 12 triggered PR workflows succeeded, including KOL CI **49280978447**, Visual QA **49280978471**, and Vercel staging.
- Visual QA run **49280978471** initially failed before tests because the hosted runner received HTTP 403 fetching the Microsoft Ubuntu package index. Rerun passed. Workflow definitions and checks were unchanged.
- On PR #207 merge commit `deb698723adae1fcf20b918023a2147a29e1f6a2`, KOL CI **49286252360** and Persistent Infrastructure **49286252417** passed; Vercel staging status succeeded.
- PR #208 was a status-only follow-up; this update also records its post-merge checks. Future status-only updates require exact-head CI and separate written approval before merge.
- PR #208 head SHA `06108c16bd96fa01b284f215f4b0f32d605285b8`: 18 checks passed and 5 were skipped (real source proof, authorized screenshots/visual QA, cloud auth, and cloud delivery).
- On PR #208 merge commit `3256cab510407ce7fb0bf9d3e5943548dabb650d`, KOL CI #1773 / run **49330551633** and Persistent Infrastructure #663 / run **49330551752** passed. Vercel status succeeded. `authorized-visual-qa`, `cloud-auth-qa`, and `cloud-delivery-e2e` were skipped; Production acceptance is not established.
- PR #203 remains in progress and was not modified.
- In PR #204, all 58 external GitHub Action references across 16 workflows were pinned to verified full commit SHAs with version comments. All 16 workflows have explicit permissions; workflow logic was not changed.

## Production state
Source project documents: `docs/KOL_COMPLETION_REPORT_20261201.md`, `docs/KOL_GAP_REGISTER_20261201.md`, and `docs/KOL_OWNER_CUTOVER_RUNBOOK_20261201.md`. They are dated 2026-12-01; operational statements are historical unless rechecked.
- The cutover runbook records the gate as canary and public launch as NO-GO.
- The scheduled Production encrypted backup and independent disposable restore succeeded on 2026-12-14 in workflow run #102 (`49249365471`), source SHA `e083dd60b6a5084373b91cfd9bf0e0851b64b92f`. Both the read-only Production connection check and the restore job passed. Encrypted artifact `16732413748` is present (200,144 bytes; expires 2027-01-13; SHA-256 `845b339dc3f2f04b6f720beec13577ebaec9faad41ad5747f4fa76437a4b49cc`). The workflow completed its Storage capture/count validation and disposable restore. This is a successful recovery as of that run, but it does not prove migration replay against current `main` SHA `3256cab510407ce7fb0bf9d3e5943548dabb650d`; no source changes were made.
- Prior reports record role, intake, DNS/mail, gate, full migration replay, and live environment evidence as incomplete or not verified. Current state: **НЕ ПРОВЕРЕНО**.
- Owner stated on 2026-12-14 that the service works and asked to skip further live checks. This is owner-reported information, not independent Production acceptance.
- Do not infer operational readiness from a green build or health endpoint.

## Code-only gap checks (historical candidate SHA `7992073261115c4b725b9b93c43fdfc53a4be107`)
- `npm run check:staging-package`: PASS; manifest/package lists 44 migration steps and verifies tracked-file hashes. Static validation only; no SQL executed and no cloud database touched.
- `npm run check:deployment-env:selftest`: PASS; reported scenarios passed, including production gate, project URL/key, and HMAC checks.
- `npm run check:action-auth`: PASS; 56 source files, 123 exported actions, 0 failures; managed role policy PASS.
- `npm run check:release-behavior`: PASS, 102 tests / 0 failures. Covers release guards, trusted trigger, CSP behavior, unavailable finance data, model privacy, public auth responses, and health-check contract.
- Direct local `node scripts/qa-i18n-route-matrix.mjs` could not load Playwright (not installed/declared); the Visual QA workflow installed its isolated browser dependency and passed the route matrix (run 49237706512). Native/legal Kyrgyz review remains **НЕ ПРОВЕРЕНО**.
- No new code defect was identified by these focused checks. Historical RED/GREEN notes are not re-claimed as new runs.

## Current migration reconciliation (2026-12-15)
- In KÖL Existing Production Artifact Restore Inspection run **49467303562**, the exact encrypted artifact **16732413748** from backup run **49249365471** was checksum-verified, decrypted, and restored to disposable local Supabase. Restore rehearsal PASS; Production data was not mutated.
- Latest replay SHA: bc3f3251ba64df48f66804c2d1254b38abeb2842 (PR #209, restore/replay run 49468047120, evidence artifact 16846006595). Baseline: **23** migration-ledger records; current repository: **16** SQL migrations. Exact version+name matches: **1/16**; same-name mappings: **12/16** including the exact match.
- On the disposable copy only, 22 historical ledger versions were marked reverted and 11 current versions with matching historical names were marked applied. Supabase CLI then applied the remaining **4** current SQL migrations successfully. Post-replay ledger contains **16/16** current version+name entries; migration replay gate PASS. No hosted migration ran.
- The replay exposed a duplicate delivery_issues read policy. The current migration now accepts only the exact expected existing policy predicate (including the stricter active-actor guard), rejects unexpected policy definitions, and applies the final stricter courier insert check. The replay passed after this correction.
- **Verification limit:** the 11 same-name/different-version migrations were reconciled by name and were not re-executed. Their source SQL bodies were not checksum-compared to the historical applied bodies because those bodies/checksums are not in the backup. Semantic equivalence for those 11 mappings remains **НЕ ПРОВЕРЕНО**; do not treat name equality alone as proof for Production.
- On this exact SHA, all 13/13 PR workflows passed and Vercel staging status succeeded. The optional authorized-design-screenshots job was SKIPPED. These checks do not establish Production or commercial readiness.
- Production migration identities remain read-only evidence: project sggajelagfonzpovnsiz (kol-travel-platform-production, 23 records) and Test project mphruawzozrpwcjgejhs (51 records). No hosted migration, DNS, configuration, order, payment, or customer-data change was made.
- The historical disposable gate still expects a 17-record ledger and 42 steps; the current staging manifest has 44. That older gate remains unsuitable for this baseline.

## Open points from the gap register
- Migration manifest static packaging: PASS (`check:staging-package`). Disposable SQL/RPC/ACL execution and replay of all later migrations: **НЕ ПРОВЕРЕНО**.
- Latest independent Production recovery: PASS for the 2026-12-14 scheduled snapshot (run #102), including Storage capture validation. Exact replay of the current repository migration sequence on that restored baseline: **НЕ ПРОВЕРЕНО**.
- Production multi-role JWT acceptance and cross-role order/delivery flow: **НЕ ПРОВЕРЕНО**.
- Intake live write, operator visibility, replay/conflict handling, and cleanup of the exact test record: **НЕ ПРОВЕРЕНО**.
- Production and full dependency audits: 0 advisories on SHA `54930d5a7ff5ad73f21c45f9e1039b202b157ec3`. Exact-head release-source gate passed in run 49260666000. Full license/base-image evidence: **НЕ ПРОВЕРЕНО**.
- RU/KG/EN static route matrix and desktop/mobile booking QA: PASS in Visual QA run 49260665620. Native device testing and legal/native Kyrgyz review: **НЕ ПРОВЕРЕНО**.
- Historical register includes SQL ledger/source mismatches. Do not apply or edit hosted migrations as part of this work.
- Branch cleanup preparation covered 134 pre-existing branches: 59 merged-PR branches, 2 ancestors of main, 54 closed-unmerged PR branches, 10 without PR, and 9 open-PR branches. Recommendations: `docs/branch-cleanup-20261214.md`. Nothing was deleted or closed.

## Owner decisions (2026-12-14)
- Partner self-service catalog entry uses existing admin moderation/publication. Do not invent or prefill prices or availability.
- Automated payments, refunds and payouts remain disabled; initial booking/order handling stays manual.
- Owner approved merge of PRs #204–#208; all five merges completed. PR #203 remains untouched.
- Owner previously asked to skip further live checks. The scheduled workflow run #102 was already completed on 2026-12-14 and is read-only against Production, with restore isolated to disposable local Supabase; this work did not trigger or modify it. No Production test write, cloud SQL, configuration change, or explicit Production deployment was performed.
- Production acceptance without supporting evidence remains **НЕ ПРОВЕРЕНО**.

## Synthetic QA evidence
- Run 49244535937: local disposable Supabase staging and Auth/role smoke passed; admin catalog moderation, partner order and partner availability jobs passed.
- Run 49244535948: partner catalog write browser/RPC/DB smoke passed, including wrong-role/cross-owner denial, draft→review, idempotent replay and request-id conflict.
- Run 49244536037: public flows and role/scope fail-closed audits passed.
- These are isolated local/disposable scenarios. Hosted cloud-auth and cloud-delivery E2E were skipped; no Production acceptance is claimed.

## Waiting for owner
- Room tariffs and dates: 34 room categories under moderation, 15 with zero price, and `room_availability` empty (from supplied owner instructions; current state **НЕ ПРОВЕРЕНО**).
- Payment policy, commissions, refunds, and payouts.
- Email and DNS records (MX/SPF/DKIM/DMARC) and end-to-end mail acceptance.
- Decision on 13 Vercel projects (12 with no identified source); do not remove anything based on project name.
- Supabase key ownership must be confirmed by the owner in the provider UI.
- Any Production feature activation or other Production change.
- Any deletion/closure of branches or PRs, including owner review of the proposed branch cleanup.
- Merge of any future status-only PR requires separate written approval.

## Next step
Use an already authorized, verified current backup to create an isolated disposable restore, then capture its baseline identity and reconcile every journal row against repository SQL and hashes. The owner asked to skip further live checks; do not retrieve or process a Production backup until the owner specifically authorizes that recovery check. After an approved restore, adapt the replay proof to the observed baseline before executing SQL in the disposable database. Keep PR #209 Draft pending separate written merge approval. Keep payments disabled and Production data/settings unchanged. The NO-GO decision remains until required Production evidence and owner decisions are resolved.


## Read-only audit update (2026-12-15)

Evidence scope: GitHub main `3256cab510407ce7fb0bf9d3e5943548dabb650d`; status-only PR #209 head `b4610b2b4cf98a195995cc673b30ce8e88f6eb8b`; read-only metadata and permission queries against the identified KÖL Production and Test Supabase projects; current KÖL Vercel project/deployment metadata. No Production write, migration, domain, runtime setting, order, payment, or customer message was made.

- PR #209 exact-head checks: 12 workflow runs succeeded, Vercel staging status succeeded; 5 conditional workflows were skipped (cloud auth, cloud delivery, authorized visual QA/screenshots, and real-source proof). This is code/QA evidence, not Production acceptance.
- Supabase marks `private.payment_provider_events` and `private.kol_privileged_mfa_controls_v1` with RLS disabled in both Production and Test. Read-only grants checks found no `private` schema usage or table CRUD rights for `anon`; `authenticated` has schema usage but no CRUD rights on these two tables. The checked-in API config exposes only `public` and `graphql_public`; the provider dashboard's live exposed-schema setting was not confirmed. Finding: critical hardening warning; direct client access was not demonstrated by current grants. Do not infer an active public exploit. Enabling RLS remains unperformed and requires checking service/function dependencies first.
- Production security issues also include leaked-password protection disabled, security-definer execution warnings, multiple permissive policies, and one RLS policy performance warning. These are provider findings, not independently proven exploits; role/JWT and function authorization acceptance remains incomplete. Supabase performance advisor reported 101 unused-index notices (informational).
- Current inventory metadata: Production has 34 room rows and 4 stays, but 0 room-availability rows, 0 tours, 0 tour schedules, and 0 orders/bookings/payments. Therefore saleable dated inventory and the end-to-end commercial path are not evidenced. Test inventory tables are empty. No prices or availability were changed or inferred.
- In the inspected Vercel team, public domain `kol.on.kg` is attached to a project named `kol-launch-staging-20260925`; its main deployment at `3256cab...` is READY with target `production`. This is a verified naming/environment-separation risk requiring owner review; no project/domain configuration was changed. `kol.go.kg` remains unverified and untouched.
- Latest visible encrypted backup/restore remains run #102 from 2026-12-14; no newer successful scheduled run was returned in the current query. Current-schema migration replay against a disposable restore remains **НЕ ПРОВЕРЕНО**.

## QA execution environment limitation (2026-12-15)

- Artifact `16732413748` from run `49249365471` remains available and unexpired, expires 2027-01-13.
- Current workspace is empty and is not a repository checkout. Local GitHub CLI is unauthenticated; Docker/Podman, Supabase CLI, `psql`, and `pg_restore` are unavailable.
- `production-backup-restore.yml` can create and restore a new snapshot; `live-backup-restore-rehearsal.yml` restores the current Test source. Neither workflow accepts the existing Production artifact #102 as migration-replay input.
- No artifact decryption, restore, or migration SQL was run in this turn. Hosted databases were not changed.
- The required next execution path is a disposable CI runner that imports the existing encrypted artifact; do not claim the migration replay PASS until that workflow succeeds on the exact candidate SHA.

## Readiness conclusion

**NO-GO for public/commercial launch.** Exact-head CI and staging deployment are green, but conditional hosted checks were skipped, production roles/intake/delivery are unaccepted, dated inventory and tour schedules are empty, current migration replay is unproven, security hardening warnings remain, and the public domain is attached to a staging-named project. Supabase's RLS warning alone does not prove client exposure; grants checked during this audit blocked direct access for `anon` and `authenticated`.

## Next step after this audit

The encrypted Production artifact from 2026-12-14 is still available (workflow run #102 / `49249365471`, artifact `16732413748`, expires 2027-01-13). The current execution workspace has no repository checkout, Docker/Supabase CLI, PostgreSQL client, or authenticated GitHub CLI. The existing `live-backup-restore-rehearsal.yml` workflow reads the current TEST source; it does not import artifact #102. Therefore no decrypt, restore, or migration replay was run in this turn. Do not substitute a fresh TEST-source rehearsal or another Production snapshot for the approved artifact.

Next, use an isolated GitHub Actions runner/workflow that downloads only artifact `16732413748`, decrypts it with the existing protected recovery secret, restores it to disposable local Supabase, captures its exact baseline, and validates migration identities before any DDL. Adapt the replay gate only after confirming which current SQL steps are absent and safe on that restored schema. Record the run SHA, artifact ID, baseline identity, commands, and exact result. Keep hosted Production unchanged. After replay is proven, close the environment-separation and security findings through reviewed changes and repeat only affected exact-head checks. Keep PR #209 Draft until separate written merge approval.


## Current migration checkpoint update (2026-12-15)

**Evidence applies to candidate code SHA `0bf713c59ebf524747ad202acbd994f31d9d856a` on PR #209.** The status-only commit that adds this record does not change the tested code.

- Manifest guard extracted into a pure validator; regression tests cover exact order, missing ID, duplicate ID, reordered IDs, malformed entry, and non-array input: **5/5 PASS** locally. The test file is part of `npm run check:release-behavior`.
- KOL CI run `49514116366` (**SUCCESS**), verify job `152436170381`; release-behavior tests, lint, typecheck, build, and aggregate release gate passed.
- All 13 triggered PR workflows completed **SUCCESS**: KOL CI `49514116366`; Local Supabase Staging Smoke `49514116379`; Existing Production Artifact Restore Inspection `49514116314`; Client Support Runtime `49514116504`; Ubuntu Docker Build `49514116322`; Partner Catalog Write Runtime `49514116334`; Persistent Infrastructure `49514116299`; Client Profile Runtime `49514116385`; Public Flows `49514116321`; Persistent Migration Proof `49514116346`; Visual QA `49514116331`; Admin Catalog Governance Runtime `49514116512`; Admin Support Runtime `49514116297`. Conditional cloud-auth, cloud-delivery, authorized visual, screenshot, and real-source checks were skipped and remain **НЕ ПРОВЕРЕНО**.
- Restore/replay workflow run `49514116314`, job `152436169107`, completed **SUCCESS**. It imported existing artifact `16732413748` from run `49249365471` into disposable local Supabase and uploaded sanitized evidence artifact `16866746263` (SHA-256 `4bea946567fe27e0f3fb698daffd6ba56f1a16c2448b4b02b910d763de304a13`). Production was not mutated.
- Restored baseline: 23 migration-ledger rows; 74 public tables, 74 with RLS enabled, 111 public policies, 64 public functions, 245 public indexes; schema-structure SHA-256 `93548494434aef51675cc38c74c8339b2aa6b5a5a121a4902e0e744ed0fc1b2a`.
- The workflow reconciled the restored ledger with 16 repository migrations, then replayed the current repository migration sequence on the disposable copy only. Post-replay ledger has 16 unique version/name pairs and exactly matches the 16 repository migration identities; `qa_migration_replay=PASS`, `production_data_mutated=false`.

## Remaining migration gate

The historical staged package `44 APPLY / 74 VERIFY` was **not executed**. Its existing replay script pins a different 17-row baseline, and the observed restored baseline has 23 rows. Static manifest order validation does not prove SQL compatibility. Clean-room rebuild from a canonical baseline, staged-package replay, hosted QA acceptance, and Production acceptance remain **НЕ ПРОВЕРЕНО**. Keep PR #209 Draft; do not apply the 44-step package or change hosted systems.

## Next step

Perform a read-only reconciliation of each staged APPLY/VERIFY SQL file against the exact restored schema and current migration ledger. Identify which steps are historical, already represented, absent, or unsafe to replay; prepare a baseline-specific disposable gate only after that mapping is complete. No staged SQL execution or Production change until the gate is reviewed and the disposable target is proven.

## Staged migration baseline guard (2026-12-15)

- Read-only review confirmed the restored artifact (23 ledger rows; 74 public tables / 74 RLS-enabled / 64 functions / 245 indexes) does not match the historical staged runner baseline (17 ledger rows; 54 / 54 / 6 / 99). The 44-step APPLY / 74 VERIFY SQL package remains unexecuted.
- Added a fail-closed runner check that probes the restored schema and stops before any staged APPLY unless all four pinned historical shape counts match. The observed restored artifact is rejected; no staged SQL is executed against it.
- RED/GREEN evidence: the new regression contract failed before the guard was implemented; after the change, the focused suite passed 9/9, and the runner syntax check passed locally.
- This code change only updates the PR branch. No staged SQL ran and no hosted database, Production data, domain, configuration, order, or payment was changed.

## Public knowledge active-actor follow-up (2026-12-15)

- Sanitized restore evidence artifact `16847650825` from workflow run `49470600150` showed that `kol_ai_materials_published_public_read_client_v1` checked only authenticated JWT presence, audience, and published status. It did not require `kol_active_actor_v1()`, contrary to the migration comment and blocked-session policy.
- Keep migration `20261206180000_kol_ai_public_knowledge_client_read_v1.sql` unchanged because it is already represented in hosted ledgers by a different version. The candidate adds a separate guarded migration and a rollback-only SQL regression harness with synthetic active/blocked users.
- The restore gate now records same-name/different-version migration pairs as `UNVERIFIED`; it no longer repairs the disposable migration ledger based on name alone or reports full replay as complete. It runs only the focused SQL regression and additive policy migration on the disposable restore.
- Targeted isolated red/green execution on disposable restore: **PASS** for code SHA `9b9dca6aa8f0e264da5574795f3c0c356b36200f`, workflow run `49519372984`, job `152454470706`. Logs confirm expected blocked-read exposure before the fix and successful active-reader/blocked-reader regression after it; synthetic fixtures rolled back. Sanitized evidence artifact: `16868617106`.
- Focused local migration-plan test: **9/9 PASS**; workflow YAML parse, every `run` block via `bash -n`, focused gate static contract, and `git diff --check`: **PASS**. Local disposable PostgreSQL tools were unavailable; the targeted database check ran in GitHub Actions disposable local Supabase.
- The saved migration ledger has no original SQL bodies or checksums, so SQL equivalence for name-only matches remains **НЕ ПРОВЕРЕНО**. Full current migration replay is **NOT RUN** by the revised gate. No hosted database or Production setting has been changed. PR #209 remains Draft; commercial launch remains **NO-GO**.

## Object-definition evidence gap

The disposable restore artifact from run `49519372984` contains function signatures and table grants, but not function bodies, trigger definitions, exact index definitions, or RPC EXECUTE privileges. The gate now captures those details from the restored schema; function bodies are compared inside the runner and only their hashes/statuses are retained. This expanded read-only reconciliation is **PENDING** on the next candidate SHA. No raw function source is exported.

## Historical staged SQL package review (read-only, 2026-12-15)

Scope is the current staged manifest and SQL files, unchanged on PR head `b1d35f686b18abc2e176a116be71a1c774f573dc` (manifest blob `4db462882d3178df7db0aa9c7e0f5784e3677421`). Evidence comes from sanitized artifact `16868617106`, schema inventory hash `93548494434aef51675cc38c74c8339b2aa6b5a5a121a4902e0e744ed0fc1b2a`.

- Manifest: 44 APPLY steps and 40 unique VERIFY files. All 44 staged APPLY files were checked against the restored catalog; their public table references exist. All 66 declared public index names, both declared tables, all 7 added columns, and all 69 declared function names already exist by name in the inventory.
- Of 88 staged CREATE POLICY declarations, 77 exist with the same table and name; 11 exact names are absent on categories, support_tickets, ticket_messages, media_files, user_profiles, and client_profiles. Name equality does not prove expression equivalence. Function bodies and trigger definitions are not in the sanitized artifact.
- Three staged APPLY files contain top-level DML/backfills whose row impact was not measured: 009 media storage metadata, 011b order-payment projection, and 012a active courier assignments/availability. None of the staged APPLY or VERIFY SQL was executed.
- Historical gate still expects 17 ledger rows and schema counts 54/54/6/99; restored artifact has 23 ledger rows and 74/74/64/245. Keep the full staged package blocked.

## Fresh local Supabase regression found

- Runtime smoke runs on parent head `4b2fa2852772fd642b7fdb1f89fbf75840298aff`: Client Profile `49520159249` and Client Support `49520159096` failed during clean local Supabase startup with `KOL_PUBLIC_KB_ACTIVE_ACTOR_GUARD_REQUIRED`. The new migration only checked for the knowledge table; earlier migrations skip the central actor function when the core KÖL tables are absent.
- Added a core-baseline skip guard for missing `user_profiles`/`user_roles` while preserving the exception when those tables exist but `kol_active_actor_v1()` is absent. RED was reproduced locally; focused migration-contract test is GREEN 1/1 locally. The guard's targeted restored-baseline regression and clean local Supabase smoke passed on code SHA `7d50b164eef8cea66e55beb1870aa1d0088d4896`.
- Parent head checks before this fix: 7 succeeded; the two smoke failures above; four runtime checks were still in progress. This follow-up supersedes that attempt.

## Latest code-head checks

**All 13 PR workflows succeeded on code SHA `7d50b164eef8cea66e55beb1870aa1d0088d4896`.** KOL CI `49523588170`; Persistent Migration Proof `49523588239`; Persistent Infrastructure `49523588180`; Local Supabase Staging Smoke `49523588500`; Client Profile `49523588157`; Client Support `49523588291`; Admin Catalog Governance `49523588187`; Admin Support `49523588206`; Partner Catalog Write `49523588273`; Public Flows `49523588246`; Ubuntu Docker Build `49523588253`; restore inspection `49523588289`; Visual QA `49523588215`.

- The clean local Supabase migration startup and targeted restored-baseline RLS regression both passed with the new guard.
- Conditional cloud-auth, cloud-delivery E2E, and authorized screenshot/design checks were skipped; they remain **НЕ ПРОВЕРЕНО**.
- Restore evidence artifact `16870771722` (run `49523588289`), SHA-256 `dc7cd0dee97d943b58329a43fff2338ac780693f7a4ddda6889480bddb5b0865`, confirms full current migration replay was not run by the revised gate. Production mutation=false.
- The 44-step staged package and its VERIFY scripts remain unexecuted.

## Disposable SQL-object reconciliation (2026-12-15)

Evidence: Existing Production Artifact Restore Inspection run `49525690430`, code SHA `b1d35f686b18abc2e176a116be71a1c774f573dc`, sanitized artifact `16869504714`; restored schema structure SHA-256 `08acc131ffb3776ee516b1dc207f2b1c27056ea5c35e34f4ea180abf12069bbb`. The source was the existing encrypted artifact `16732413748`; all inspection and SQL execution were confined to disposable local Supabase.

- Captured 113 function bodies in the runner; 97 were exact text matches, 11 differed from their repository candidate, and 5 had no candidate source. Bodies were not included in the artifact. Five unmatched finance functions are present under `ops/release-sql`, which the matcher did not yet scan. Those and the 11 textual differences remain **НЕ ПРОВЕРЕНО** pending a rerun with broader source coverage and whitespace-only comparison classification.
- Captured all 58 non-internal trigger definitions; all 58 were enabled (`O`, origin mode). Captured all 254 index definitions; all were valid and ready, with 129 unique indexes. This is catalog evidence from the restored copy, not proof that every definition matches a current migration file.
- Captured 64 public RPC privilege rows. Every row showed effective EXECUTE for `anon`, `authenticated`, and `service_role`; direct PUBLIC EXECUTE was false. Compared with the historical expected grants in `ops/production-baseline/kol-production-acl-parity-20261122.sql`, 6 of 51 public RPCs declared there matched, 45 differed by having extra role access, and 13 captured RPCs had no entry in that baseline. This is a confirmed ACL discrepancy in the restored artifact and is **NOT a Production change**; no ACL was modified.
- The migration ledger still contains names without SQL checksums. Same-name SQL equivalence remains **НЕ ПРОВЕРЕНО** and full migration replay remains **NOT RUN**.
- Updated the matcher to include staged schema, current migrations, and non-draft `ops/release-sql` sources; it distinguishes exact text matches from whitespace-folded matches while preserving whitespace inside SQL strings. The updated comparison has not yet run against the disposable database.

PR #209 remains Draft; commercial launch remains **NO-GO**. No hosted database, Production data, domain, order, or payment was changed.

## Read-only SQL reconciliation extension (2026-12-15)

- The function-body comparison includes `supabase/schema/*.sql` as well as the historical schema snapshot and current migrations. Matching rows retain only body hashes, statuses, and repository source paths; raw restored function source stays in the runner temporary directory and is deleted during cleanup.
- Added `scripts/qa-staged-backfill-impact.sql`, which uses aggregate SELECT counts on the disposable restored database for the staged 009 media bucket fill, 011b payment projection sync, and both 012a courier assignment/availability updates. It outputs no row identifiers or customer data. The report is added to the sanitized artifact and schema-component hash.
- Local Python regression tests: **3/3 PASS**, including staged/release-source inclusion; Python compilation: **PASS**. Candidate results are recorded below. No staged APPLY/VERIFY SQL was executed. Production and hosted databases remain unchanged.

### Gate correction after the first candidate run

- Static contract on `db8d74230a29f830068df4dbb3eade855004bf50` correctly exposed that the regression test referenced `repository_sources` before that helper was committed; the disposable restore job started, but its static contract failed. The runner now defines the helper and accepts the staged-schema directory required by the workflow. Local tests are rerun on this exact code; Actions results are pending.

## Latest disposable restore results

On code SHA `cf40d51b5dec9fd064c53e81fea1faccc35d1019`, restore inspection run `49528648344` succeeded and uploaded sanitized artifact `16871294879` (SHA-256 `5e165d68fd5e14b19862116074b0f54908a5581e544aed586d11ecce18e9d5bc`). The result records `restore=PASS`, `production_data_mutated=false`, and restored schema structure SHA-256 `8702283d2e69c4ba4964c6f132177bc91a0bee971a4d318a102580ea9246becc`.

- Function-body reconciliation: 113 functions; 103 exact repository-source matches, 0 whitespace-only matches, 10 textual differences, 0 functions without source candidates. The 10 differences remain unresolved for review. Raw bodies were not exported.
- The 10 differing signatures are `admin_confirm_intake_order_atomic`, `admin_link_intake_pickup_order_atomic`, `assign_courier_atomic`, `claim_anonymous_intake_by_verified_email_atomic`, `courier_transition_delivery_atomic`, `create_order_atomic`, `create_stay_booking_atomic`, `create_tour_booking_atomic`, `get_courier_active_deliveries`, and `quote_intake_delivery_fee_atomic`. The 103 matches each matched at least one baseline, current migration, or release SQL source; staged draft files were not the sole match.
- Backfill impact SELECT counts: 009 media metadata **0**, 011b payment projection **0**, 012a missing active assignments **0**, 012a courier availability updates **0**. No staged APPLY/VERIFY SQL ran.
- Catalog evidence: 58/58 triggers enabled; 254/254 indexes valid and ready (129 unique). RPC snapshot: 64 public functions, each effectively executable by anon, authenticated, and service_role; direct PUBLIC EXECUTE is absent. Compared with the historical expected ACL list, 6/51 declarations match, 45 have extra role access, and 13 captured RPCs have no baseline entry. This is a material restored-artifact ACL discrepancy; no ACL was changed.
- Exact trigger and index definitions were captured, but their definition-by-definition comparison with repository SQL remains **НЕ ПРОВЕРЕНО**. The captured trigger/index health flags all passed.
- Migration ledger reconciliation remains unresolved: 23 ledger records vs 17 repository migrations, 1 exact version/name match, 12 same-name pairs with SQL equivalence **UNVERIFIED**. Full migration replay remains **NOT RUN**.
- The active-user knowledge policy regression reproduced the blocked-reader exposure before the additive fix and passed for active/blocked synthetic users afterward; the fixtures rolled back.
- All 13 triggered PR workflows succeeded on code SHA `cf40d51b5dec9fd064c53e81fea1faccc35d1019`: KOL CI `49528648345`; Persistent Migration Proof `49528648405`; Persistent Infrastructure `49528648453`; Local Supabase Staging Smoke `49528648507`; Client Profile `49528648528`; Client Support `49528648446`; Admin Catalog Governance `49528648403`; Admin Support `49528648526`; Partner Catalog Write `49528648416`; Public Flows `49528648478`; Ubuntu Docker Build `49528648487`; restore inspection `49528648344`; Visual QA `49528648375`. The authorized design screenshots job was **SKIPPED**.

## Next step

Compare the ten function bodies and all captured trigger/index definitions against their exact authoritative SQL sources, then map all 64 RPC grants to the intended allowlist and prepare the least-privilege correction for disposable QA. Resolve the name-only migration mappings before any full replay. Keep PR #209 Draft; do not apply the staged package or mutate hosted systems.

## SQL reconciliation guard correction

- Corrected the local SQL source matcher to limit body extraction to its own statement and require matching argument identity and SECURITY mode. Unsupported/defaulted declarations remain unverified.
- Six focused Python tests pass, including mismatched signatures, security modes, cross-statement extraction and literals. This comparison is limited to body, identity and SECURITY mode and does not certify full function equivalence or migration replay.
- PR #209 remains Draft. Hosted databases and Production remain unchanged. Disposable restore and active-user regression must be verified on the new code SHA.

## Catalog fingerprint comparison

- Added a dated, read-only Production catalog snapshot (2026-12-16 12:07 UTC), covering 113 functions, 58 triggers and 254 indexes in public/private. Definitions are hashed, with effective role privileges and object state captured separately.
- The disposable restore workflow now compares each catalog identity, definition hash and privilege/state against that snapshot. Differences remain UNVERIFIED and do not authorize a hosted change.
- Eight focused Python tests pass. The new comparison awaits the exact-SHA disposable workflow result.

## Catalog and migration evidence follow-up

- Draft code SHA `2d015deaa13fe1fbd17e2926ef4c4e836614b847` completed disposable restore inspection [49793146185](https://github.com/stvelikiy-star/kol-travel-platform/actions/runs/49793146185). The dated live catalog snapshot comparison returned 368 MATCH and 57 PRIVILEGES_OR_STATE_DIFFER out of 425 objects. The active-user policy regression reproduced RED and passed GREEN on the disposable database. Production was unchanged.
- The stricter source matcher reported only 2 body matches and 4 differences. Unsupported declarations remain unverified. These counts do not establish full SQL equivalence.
- Added a read-only comparison of stored migration statements against repository SQL in the disposable workflow. Names are used only to locate candidates. SQL text and raw ledger statements are never uploaded. No ledger entries are rewritten and full replay remains NOT RUN.

## Disposable replay diagnostic

- Restore run [49794047182](https://github.com/stvelikiy-star/kol-travel-platform/actions/runs/49794047182) on `2e03070722cab2f14012d6bd1bde6fcd99663698` reported 254/254 index and 58/58 trigger definition matches. All 113 function definition hashes matched the dated Production snapshot, with 57 effective privilege/state differences. These require review of restore ACL behavior.
- Migration SQL comparison found 5 text matches, 7 text differences and 5 migrations without a same-name candidate. Text differences need review and are not semantic equivalence findings.
- Added a rollback-only full SQL replay diagnostic restricted to the loopback disposable Supabase target. A failed replay fails the inspection job after independent policy checks. Its result on the new SHA is pending.
- No hosted migrations or Production changes were made.

## Full replay failure

- On `612c20e035359fed7bbb9e5fcedb22938e62558f`, restore inspection [49794770371](https://github.com/stvelikiy-star/kol-travel-platform/actions/runs/49794770371) failed the full replay gate at migration `20261122071538_kol_ai_admin_knowledge_hub_v1.sql` with PostgreSQL SQLSTATE 42710. No hosted mutation occurred.
- The independent blocked-user policy RED/GREEN check still passed in the same disposable job. Added sanitized duplicate-object and privilege-difference diagnostics for the next run.
- Do not mark the replay PASS or apply historical SQL to hosted databases. PR #209 remains Draft.

## Replay diagnosis

- Run [49795656629](https://github.com/stvelikiy-star/kol-travel-platform/actions/runs/49795656629) on `3c42585b697219d9a3cd25d1f8893a79766aefc1` failed at existing policy `kol_ai_materials_editor_read_v1` (SQLSTATE 42710) in the fifth migration. The rollback-only replay stopped as designed.
- Catalog definition hashes matched for 254 indexes, 58 triggers and 113 functions. Effective function privilege differences occurred on 57 functions, including 55 anon, 25 authenticated and 34 service_role differences, with overlap. These compare restored and dated live snapshots.
- The SQL comparison now also locates candidates by version and reports token-only matches for review. Candidate identity alone never establishes equivalence. Thirteen focused Python tests pass locally. Hosted systems remain unchanged.

## Local browser MFA fixture

- The privileged server-side active-actor check requires the corresponding database RPC in local browser smoke fixtures. Prepared a loopback-only fixture that installs the actual staged MFA migration and an active-profile/role predicate when absent.
- Local shell syntax and diff checks pass. Browser runtime verification on the resulting PR SHA remains pending.

## Strict correction checkpoint — 2026-12-16

Code and fixture checkpoint: `a002a7382ca227de10632996d3be2c93e3758c66`. PR #209 remains Draft.

- Added candidate migrations to remove direct browser writes to legacy refunds and restrict legacy PUBLIC policies for active actors. Public room reads remain unchanged.
- The restored disposable database passed refund write denial, blocked-knowledge RED/GREEN and blocked-profile-with-active-role regression. Privileged MFA AAL1/AAL2 checks passed in a rolled-back transaction.
- Privileged application profiles now consult the database actor gate before service-role actions, including when the application MFA flag is unset. The local browser fixtures install the actual staged gate.
- [Restore inspection](https://github.com/stvelikiy-star/kol-travel-platform/actions/runs/49803759176) passed on this SHA. Three pending migrations replayed with rollback. Function ACL parity was restored only on the disposable copy and verified against the dated snapshot.
- [Cleanroom](https://github.com/stvelikiy-star/kol-travel-platform/actions/runs/49803759145) passed from the pinned 2026-11-22 schema baseline plus subsequent migrations. Catalog comparison matched 113 functions, 58 triggers and 254 indexes. This is baseline reconstruction, not replay of every original historical SQL file from an empty database.
- [CI](https://github.com/stvelikiy-star/kol-travel-platform/actions/runs/49803759406) and [local Supabase smoke](https://github.com/stvelikiy-star/kol-travel-platform/actions/runs/49803759319) passed on the checkpoint. Other local role/runtime runs are listed in the PR checks.
- The existing protected cloud QA MFA rollback script also passed against the dedicated test project. Its control flag remained false afterward. This does not establish that the new candidate migrations are deployed in cloud QA.
- Production, domain and real payments were not changed. The hosted QA deployment of the candidate migrations, full cloud role/browser acceptance, real Storage backup recovery and owner confirmation of catalog prices/availability remain open. Visual QA was still running at this checkpoint.
- Historical ledger SQL differences remain recorded for review. Do not rewrite historical ledger entries or claim full historical SQL identity. Commercial decision remains NO-GO.
