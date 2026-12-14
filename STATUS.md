# KÖL — current status

Updated: 2026-12-14 (Asia/Bishkek)
Candidate line: `fix/kol-agent-rules-20261214`
Base at branch creation: `main` — `e083dd60b6a5084373b91cfd9bf0e0851b64b92f`
Release decision: **NO-GO for public/commercial launch**. No Production change made.

## Development line
- Candidate branch created from the recorded `main` head.
- Draft PR #204: https://github.com/stvelikiy-star/kol-travel-platform/pull/204
- PR #203 remains in progress and was not modified.
- Main combined status at current check: Vercel success only. Complete main workflow inventory: **НЕ ПРОВЕРЕНО**.
- Latest candidate SHA `13f9a34080d5ad5edf4d280ddf2c689d7c49240d`: all 14 PR workflows succeeded. KOL CI run **49243097196** / workflow #1759 passed, including `check:release-source` step #30. Visual QA run **49243097306** / workflow #1525 passed desktop/mobile booking QA and the static RU/KG/EN route matrix. Backup workflow tooling/contract jobs passed, while all Production-specific restore/schema-export jobs were skipped; no Production backup or recovery occurred.
- On this branch, all 58 external action references across 16 workflows are pinned to verified full commit SHAs with version comments. All 16 workflows have explicit permissions. Three `packages: read` scopes are used by workflows that authenticate to GHCR; no workflow permission changes were made. Workflow logic is unchanged. The exact-head CI result is recorded above.

## Production state
Source project documents: `docs/KOL_COMPLETION_REPORT_20261201.md`, `docs/KOL_GAP_REGISTER_20261201.md`, and `docs/KOL_OWNER_CUTOVER_RUNBOOK_20261201.md`. These are dated 2026-12-01, so their operational statements are historical unless rechecked.
- The cutover runbook records gate as canary and public launch as NO-GO.
- A historical backup/restore workflow succeeded for a 2026-12-01 snapshot; Storage then contained 0 objects. Current backup freshness and restoration of nonempty Storage: **НЕ ПРОВЕРЕНО**.
- Prior report records role, intake, DNS/mail, gate, full migration replay, and live environment evidence as incomplete or not verified. Current state: **НЕ ПРОВЕРЕНО**.
- Do not infer operational readiness from a green build or health endpoint.

## Code-only gap checks (candidate SHA `7992073261115c4b725b9b93c43fdfc53a4be107`)
- `npm run check:staging-package`: PASS; manifest/package lists 44 migration steps and verifies tracked-file hashes. It is static validation only: no SQL executed and no cloud database touched.
- `npm run check:deployment-env:selftest`: PASS; all reported scenarios passed, including production gate, project URL/key, and HMAC checks.
- `npm run check:action-auth`: PASS; 56 source files, 123 exported actions, 0 failures; managed role policy PASS.
- `npm run check:release-behavior`: PASS, 102 tests / 0 failures. Covers release guards, trusted trigger, CSP behavior, unavailable finance data, model privacy, public auth responses, and health-check contract.
- The direct local `node scripts/qa-i18n-route-matrix.mjs` attempt could not load Playwright (not installed/declared); the exact-head Visual QA workflow installed its isolated browser dependency and passed the route matrix (run 49237706512). Native/legal Kyrgyz review remains **НЕ ПРОВЕРЕНО**.
- No new code defect was identified from these focused checks; existing contracts were exercised, not rewritten. Historical RED/GREEN notes are not re-claimed as new runs.

## Open points from the gap register
- Migration manifest static packaging is PASS (`check:staging-package`); disposable SQL/RPC/ACL execution and replay of all later migrations: **НЕ ПРОВЕРЕНО**.
- Latest independent Production recovery, including data and Storage objects: **НЕ ПРОВЕРЕНО**.
- Production multi-role JWT acceptance and cross-role order/delivery flow: **НЕ ПРОВЕРЕНО**.
- Intake live write, operator visibility, replay/conflict handling and cleanup of the exact test record: **НЕ ПРОВЕРЕНО**.
- Production and full dependency audits: 0 advisories on SHA `54930d5a7ff5ad73f21c45f9e1039b202b157ec3`. The latest exact-head release-source check passed in run 49243097196. Full license/base-image evidence: **НЕ ПРОВЕРЕНО**.
- RU/KG/EN static route matrix and desktop/mobile booking QA: PASS in the latest Visual QA run 49243097306. Native device testing and legal/native Kyrgyz review: **НЕ ПРОВЕРЕНО**.
- Historical register includes many SQL ledger/source mismatches. Do not apply or edit hosted migrations as part of this work.
- Branch cleanup preparation completed for 134 pre-existing branches: 59 merged-PR branches, 2 ancestors of main, 54 closed-unmerged PR branches, 10 without PR, and 9 open-PR branches. Details and owner recommendations: `docs/branch-cleanup-20261214.md`. Nothing was deleted or closed.

## Decisions confirmed by owner (2026-12-14)
- Partner self-service catalog entry; use the existing admin moderation/publication flow. Do not manually invent or prefill prices/availability.
- Automated payments, refunds and payouts remain disabled; initial booking/order handling stays manual.
- PR #204 remains Draft until a separate written merge approval. PR #203 stays untouched.
- Start with isolated synthetic QA. No Production test-write, merge or deployment permission was given in this response.

## Synthetic QA evidence
- Run 49244535937: local disposable Supabase staging and Auth/role smoke passed; admin catalog moderation, partner order and partner availability jobs passed.
- Run 49244535948: partner catalog write browser/RPC/DB smoke passed, including wrong-role/cross-owner denial, draft→review, idempotent replay and request-id conflict.
- Run 49244536037: public flows and role/scope fail-closed audits passed.
- These are isolated local/disposable scenarios. Hosted cloud-auth and cloud-delivery E2E were skipped; no Production acceptance is claimed.

## Waiting for owner
- Room tariffs and dates: 34 room categories under moderation, 15 with zero price, and `room_availability` empty (as recorded in the supplied owner instructions; current state **НЕ ПРОВЕРЕНО**).
- Payment policy, commissions, refunds, and payouts.
- Email and DNS records (MX/SPF/DKIM/DMARC) and end-to-end mail acceptance.
- Decision on 13 Vercel projects (12 with no identified source); do not remove anything based on project name.
- Supabase key ownership must be confirmed by the owner in the provider UI.
- Any merge, feature activation, or Production action.
- Any deletion/closure of branches or PRs, including the owner review of the proposed branch cleanup.

## Next step
Isolated synthetic QA and exact-head CI are complete. Next would be a narrowly scoped Production intake/role acceptance, but it requires separate written authorization under the project rules. Until then, keep PR #204 Draft, payments disabled, and all Production settings/data unchanged.
