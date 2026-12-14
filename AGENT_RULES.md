# Agent rules — KÖL

## Source of truth
- `STATUS.md` is the only current project-state record. Update it in every commit that changes project state.
- Treat project documents and CI evidence as dated evidence. Preserve their SHA, run number, and scope; do not upgrade historical evidence to current status.
- Mark unavailable or unverified evidence as **НЕ ПРОВЕРЕНО**.

## Branch and pull request
- Use only `fix/kol-agent-rules-20261214` as the candidate branch for this work.
- Keep one candidate PR to `main`, Draft only. Do not merge without the owner's written “да”.
- Do not create additional branches, force-push, delete branches/files, or close PRs. Do not modify PR #203; it is in progress.

## Protected operations
Without separate owner authorization, do not change Production, DNS, email, Vercel settings, environment variables, hosted database migrations, real payments/refunds/payouts, alcohol functionality, customer data, or room prices/availability.
Never bypass `PRODUCTION_RUNTIME_IMPLEMENTATION_READY`, `KOL_PRODUCTION_RUNTIME_READY`, CI checks, or release gates.
Never output secret values; refer only to variable names.
Do not work on MARINA SMART, FLEX, or other projects.

## Code, tests, and decisions
- Do not invent prices, inventory, fees, or partner terms.
- A code-only fix must have a focused contract test. Demonstrate RED on the old behavior and GREEN after the fix in an isolated environment.
- Do not weaken workflow logic, permissions, or release gates.
- Do not claim a task is complete unless the stated evidence proves it.

## Report format
In Russian, report: (1) what changed, (2) exact SHA and PR number, (3) checks with run IDs and outcomes, (4) what remains unverified, (5) owner decisions required, (6) next step.
