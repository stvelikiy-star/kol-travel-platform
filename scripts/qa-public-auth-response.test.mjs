import {test} from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {requestPrivateEmailLink,validPublicAuthEmail,selfRegistrationAvailable} from "../src/lib/auth/public-auth-response.ts";
test("success, nonexistent account, rate limit and transport failure return the same public status",async()=>{
 for(const value of [{error:null},{error:{status:400}},{error:{status:404}},{error:{status:429}},{error:{status:500}}])assert.equal(await requestPrivateEmailLink(async()=>value),"sent");
 assert.equal(await requestPrivateEmailLink(async()=>{throw Error("transport")}),"sent");
});
test("bounded input and manual-only production registration",()=>{
 assert.equal(validPublicAuthEmail("user@example.invalid"),true);
 for(const value of ["","a @b.test","a\nb@example.invalid","a".repeat(255)+"@example.invalid"])assert.equal(validPublicAuthEmail(value),false);
 assert.equal(selfRegistrationAvailable("production"),false);
 assert.equal(selfRegistrationAvailable("staging"),true);
 const signup=readFileSync("src/app/actions/client/onboarding.ts","utf8");
 assert.ok(signup.indexOf("if(!selfRegistrationAvailable(getDeploymentEnvironment()))")>=0);
 assert.ok(signup.indexOf("if(!selfRegistrationAvailable(getDeploymentEnvironment()))")<signup.indexOf("await supabase.auth.signInWithOtp"));
 assert.match(readFileSync("src/app/register/page.tsx","utf8"),/!registrationAvailable \?/);
 assert.match(readFileSync("src/app/actions/auth.ts","utf8"),/requestPrivateEmailLink\(\(\)=>supabase\.auth\.signInWithOtp/);
 assert.match(readFileSync("src/app/actions/accountSecurity.ts","utf8"),/requestPrivateEmailLink\(\(\)=>supabase\.auth\.resetPasswordForEmail/);
});

test("existing role and account-security callbacks remain ahead of the manual-only onboarding guard",()=>{
 const callback=readFileSync("src/app/auth/callback/route.ts","utf8");
 const role=callback.indexOf("if (existingRoles?.length)");
 const recovery=callback.indexOf('if (next === "/account/security"');
 const guard=callback.indexOf("if(!selfRegistrationAvailable(getDeploymentEnvironment()))");
 const rpc=callback.indexOf("await completeClientOnboarding");
 assert.ok(role>=0&&recovery>=0&&guard>role&&guard>recovery&&rpc>guard);
 assert.match(callback.slice(guard,rpc),/delete\(onboardingCookie\)/);
 assert.match(callback.slice(guard,rpc),/NextResponse\.redirect\(new URL\("\/profile-required"/);
 const data=readFileSync("src/lib/data/client-onboarding-supabase.ts","utf8");
 const blocked=data.indexOf("if(!selfRegistrationAvailable(getDeploymentEnvironment()))");
 assert.ok(blocked>=0&&blocked<data.indexOf('supabase.rpc("client_onboarding_complete_atomic"'));
 const page=readFileSync("src/app/profile-required/page.tsx","utf8");
 assert.match(page,/registrationAvailable\?"\/register":"\/contacts"/);
});
