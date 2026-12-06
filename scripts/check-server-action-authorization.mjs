// CI guard for every exported action under src/app/actions/**.
// No running application, database, credentials or external requests needed.
import fs from "node:fs";
import path from "node:path";
import ts from "typescript";

const root = path.resolve("src/app/actions");
const failures = [];
let files = 0;
let exportsChecked = 0;
let explicitDemos = 0;
const exemptions = new Map([
  ["shared/action-result.ts:createDemoActionResult", /mode:\s*"demo"/],
  ["auth.ts:signInAction", /signInWithPassword\s*\(/],
  ["auth.ts:signInClientWithEmailAction", /signInWithOtp\s*\(/],
  ["accountSecurity.ts:requestAccountPasswordReset", /supabase\.auth\.resetPasswordForEmail\s*\(email,\s*\{redirectTo:\s*callback\}\)/],
  ["auth.ts:signOutAction", /signOut\s*\(/],
  ["client/onboarding.ts:requestClientAccessAction", /signInWithOtp\s*\(/],
  ["public/intake.ts:submitPublicIntakeRequest", /\.rpc\s*\(\s*["']kol_public_intake_signed["']/]
]);

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (/\.tsx?$/.test(entry.name) && !entry.name.endsWith(".d.ts")) audit(file);
  }
}

function isExported(node) {
  return Boolean(node.modifiers?.some(mod => mod.kind === ts.SyntaxKind.ExportKeyword));
}

function audit(file) {
  files++;
  const source = fs.readFileSync(file, "utf8");
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const relative = path.relative(root, file).replaceAll(path.sep, "/");
  for (const node of tree.statements) {
    let actions = [];
    if (ts.isFunctionDeclaration(node) && isExported(node) && node.name) {
      actions = [{ name: node.name.text, code: node.body?.getText(tree) ?? "" }];
    } else if (ts.isVariableStatement(node) && isExported(node)) {
      actions = node.declarationList.declarations
        .filter(decl => ts.isIdentifier(decl.name) && decl.initializer &&
          (ts.isArrowFunction(decl.initializer) || ts.isFunctionExpression(decl.initializer)))
        .map(decl => ({ name: decl.name.getText(tree), code: decl.initializer.getText(tree) }));
    }
    for (const action of actions) {
      exportsChecked++;
      const id = relative + ":" + action.name;
      const code = action.code;
      if (id === "accountSecurity.ts:updateOwnAccountPassword" ||
          id === "accountSecurity.ts:updateOwnAccountEmail") {
        // All roles may edit their own Supabase identity. Verify the session
        // before the only permitted mutation, on the same user-scoped client.
        const guard = /const\s+\{\s*data:\s*\{\s*user\s*\},\s*error:\s*identityError\s*\}\s*=\s*await supabase\.auth\.getUser\(\);\s*if\s*\(identityError\s*\|\|\s*!user\)\s*redirect\([^;]+\);/.exec(code);
        const writes = [...code.matchAll(/supabase\.auth\.updateUser\s*\(/g)];
        const field = action.name === "updateOwnAccountEmail" ? "email" : "password";
        const ownField = new RegExp("supabase\\.auth\\.updateUser\\s*\\(\\s*\\{\\s*" + field + "\\s*\\}");
        if (!guard || writes.length !== 1 || writes[0].index < guard.index + guard[0].length ||
            !ownField.test(code) || !code.includes("await createSupabaseServerClient()") ||
            /(?:\.admin\b|service_role|\.from\s*\(|\.rpc\s*\()/i.test(code)) {
          failures.push(id + " missing verified self-service identity contract");
        }
        continue;
      }
      const exemption = exemptions.get(id);
      if (exemption) {
        if (!exemption.test(code)) failures.push(id + " missing audited public/auth entrypoint contract");
        if (relative === "public/intake.ts" && (!source.includes("trustedIntakeIp(await headers(), process.env.KOL_INTAKE_TRUSTED_IP_HEADER)") || !source.includes("formStartedAt") || !source.includes('createHmac("sha256", secret).update("kol_public_intake_v1:" + signedPayload') || !/p_signature:\\s*signature/.test(source))) {
          failures.push(id + " missing bot/IP guard");
        }
        continue;
      }
      if (/DemoAction$/.test(action.name)) {
        if (/\.(?:insert|update|delete|upsert|rpc|upload)\s*\(/.test(code) ||
            !/return\s+create(?:AiDispatcher|Courier)?DemoActionResult\s*\(/.test(code)) {
          failures.push(id + " demo action unexpectedly writes or lacks demo-only result");
        } else {
          explicitDemos++;
        }
        continue;
      }
      // A role check must be present in the exported action itself. This is a
      // conservative rule: even delegates to deeper write adapters require one.
      const guarded = /\brequire(?:Role|Client|Partner|Courier|Admin|SuperAdmin)\s*\(/.test(code) &&
        /if\s*\(\s*!\s*\w+\.ok\s*(?:\|\||\))/.test(code);
      if (!guarded) failures.push(id + " has no explicit checked-role guard");
    }
  }
}
walk(root);
console.log(JSON.stringify({files, exportedActions: exportsChecked, demoOnly: explicitDemos, failures}, null, 2));
if (failures.length) process.exitCode = 1;
