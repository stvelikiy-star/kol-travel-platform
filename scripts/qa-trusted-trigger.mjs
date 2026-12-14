// This guard is intentionally separate from the workflow job-level guard.
// The cloud scripts hold service-role secrets and must reject manual invocation,
// forks, unreviewed PRs, or an unexpected repository/branch.
const allowedManualRefs = new Set([
  "refs/heads/release/kol-unified-p0-20261120",
  "refs/heads/design/kol-next-20261121",
  "refs/heads/feat/kol-content-visual-editor-20261123",
  "refs/heads/feat/kol-superadmin-user-access-20261124",
  "refs/heads/release/kol-unified-qa-candidate-20261125",
  "refs/heads/fix/kol-owner-access-usability-20261127"
]);
export function isTrustedKolQaTrigger(env = process.env) {
  if (env.GITHUB_ACTIONS !== "true" ||
      env.GITHUB_REPOSITORY !== "stvelikiy-star/kol-travel-platform" ||
      env.GITHUB_ACTOR !== "stvelikiy-star") return false;
  if (env.GITHUB_EVENT_NAME === "workflow_dispatch") return allowedManualRefs.has(env.GITHUB_REF);
  return env.GITHUB_EVENT_NAME === "pull_request" &&
    ((env.GITHUB_HEAD_REF === "release/kol-unified-qa-candidate-20261125" &&
      env.GITHUB_REF === "refs/pull/182/merge") ||
     (env.GITHUB_HEAD_REF === "fix/kol-owner-access-usability-20261127" &&
      env.GITHUB_REF === "refs/pull/185/merge") ||
     (env.GITHUB_HEAD_REF === "fix/kol-completion-20261201" &&
      env.GITHUB_BASE_REF === "main" &&
      env.GITHUB_REF === "refs/pull/194/merge") ||
     (env.GITHUB_HEAD_REF === "fix/kol-home-locale-residuals-20261214" &&
      env.GITHUB_BASE_REF === "main" &&
      env.GITHUB_REF === "refs/pull/203/merge"));
}

// Release-only tests retain their previous PR restriction and accept the
// current release candidate's exact PR or owner-dispatched branch only.
export function isTrustedKolQaReleaseTrigger(env = process.env) {
  if (!isTrustedKolQaTrigger(env)) return false;
  return env.GITHUB_EVENT_NAME === "pull_request" ||
    (env.GITHUB_EVENT_NAME === "workflow_dispatch" &&
     env.GITHUB_REF === "refs/heads/fix/kol-owner-access-usability-20261127");
}
