import assert from "node:assert/strict";
import { test } from "node:test";
import { isTrustedKolQaTrigger, isTrustedKolQaReleaseTrigger } from "./qa-trusted-trigger.mjs";
const repo="stvelikiy-star/kol-travel-platform";
const common={GITHUB_ACTIONS:"true",GITHUB_REPOSITORY:repo,GITHUB_ACTOR:"stvelikiy-star"};
const validPR={...common,GITHUB_EVENT_NAME:"pull_request",GITHUB_HEAD_REF:"release/kol-unified-qa-candidate-20261125",GITHUB_REF:"refs/pull/182/merge"};
const manual={...common,GITHUB_EVENT_NAME:"workflow_dispatch",GITHUB_REF:"refs/heads/feat/kol-superadmin-user-access-20261124"};
test("trusted exact KÖL PR #182 accepted",()=>assert.equal(isTrustedKolQaTrigger(validPR),true));
test("existing owner dispatch retained",()=>assert.equal(isTrustedKolQaTrigger(manual),true));
for(const [what,changes] of [
  ["fork repository", {GITHUB_REPOSITORY:"untrusted/kol-travel-platform"}],
  ["wrong actor", {GITHUB_ACTOR:"untrusted-user"}],
  ["not GitHub Actions", {GITHUB_ACTIONS:"false"}],
  ["other PR", {GITHUB_REF:"refs/pull/183/merge"}],
  ["other head branch", {GITHUB_HEAD_REF:"malicious-branch"}],
  ["push event", {GITHUB_EVENT_NAME:"push",GITHUB_REF:"refs/heads/release/kol-unified-qa-candidate-20261125"}],
  ["unapproved dispatch branch", {GITHUB_EVENT_NAME:"workflow_dispatch",GITHUB_REF:"refs/heads/main"}],
  ["unapproved manual actor", {GITHUB_EVENT_NAME:"workflow_dispatch",GITHUB_REF:"refs/heads/feat/kol-superadmin-user-access-20261124",GITHUB_ACTOR:"untrusted-user"}],
]) test("reject "+what,()=>assert.equal(isTrustedKolQaTrigger({...validPR,...changes}),false));

const currentPR={...common,GITHUB_EVENT_NAME:"pull_request",GITHUB_HEAD_REF:"fix/kol-owner-access-usability-20261127",GITHUB_REF:"refs/pull/185/merge"};
const currentDispatch={...common,GITHUB_EVENT_NAME:"workflow_dispatch",GITHUB_REF:"refs/heads/fix/kol-owner-access-usability-20261127"};
for(const [name,env] of [["PR185",currentPR],["owner dispatch",currentDispatch]]){
 test("current release accepted: "+name,()=>{assert.equal(isTrustedKolQaTrigger(env),true);assert.equal(isTrustedKolQaReleaseTrigger(env),true);});
 for(const [label,changes] of [["actor",{GITHUB_ACTOR:"untrusted-user"}],["repository",{GITHUB_REPOSITORY:"fork/kol-travel-platform"}],["not actions",{GITHUB_ACTIONS:"false"}],["push",{GITHUB_EVENT_NAME:"push"}]])
   test("reject current release "+name+" "+label,()=>assert.equal(isTrustedKolQaReleaseTrigger({...env,...changes}),false));
}
test("reject wrong PR185 number",()=>assert.equal(isTrustedKolQaReleaseTrigger({...currentPR,GITHUB_REF:"refs/pull/182/merge"}),false));
test("reject wrong PR185 branch",()=>assert.equal(isTrustedKolQaReleaseTrigger({...currentPR,GITHUB_HEAD_REF:"release/kol-unified-qa-candidate-20261125"}),false));
test("reject unrelated manual branch for release-only tests",()=>assert.equal(isTrustedKolQaReleaseTrigger(manual),false));
test("retain historical PR182",()=>assert.equal(isTrustedKolQaReleaseTrigger(validPR),true));

const completionPR={...common,GITHUB_EVENT_NAME:"pull_request",GITHUB_HEAD_REF:"fix/kol-completion-20261201",GITHUB_BASE_REF:"main",GITHUB_REF:"refs/pull/194/merge"};
test("owner-approved PR194 accepted",()=>{assert.equal(isTrustedKolQaTrigger(completionPR),true);assert.equal(isTrustedKolQaReleaseTrigger(completionPR),true);});
for(const [label,changes] of [
 ["actor",{GITHUB_ACTOR:"untrusted-user"}],["repository",{GITHUB_REPOSITORY:"fork/kol-travel-platform"}],
 ["not actions",{GITHUB_ACTIONS:"false"}],["push",{GITHUB_EVENT_NAME:"push"}],
 ["wrong PR",{GITHUB_REF:"refs/pull/193/merge"}],["wrong head",{GITHUB_HEAD_REF:"unapproved"}],
 ["wrong base",{GITHUB_BASE_REF:"other"}],["manual",{GITHUB_EVENT_NAME:"workflow_dispatch",GITHUB_REF:"refs/heads/fix/kol-completion-20261201"}]
]) test("PR194 denies "+label,()=>{assert.equal(isTrustedKolQaTrigger({...completionPR,...changes}),false);assert.equal(isTrustedKolQaReleaseTrigger({...completionPR,...changes}),false);});
