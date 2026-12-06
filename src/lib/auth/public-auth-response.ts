// Public email flows deliberately give the same result for provider success,
// failure and throttling. The provider still enforces its own rate limits.
export async function requestPrivateEmailLink(send:()=>Promise<unknown>):Promise<"sent">{
 try{await send();}catch{/* Never disclose provider or account state to requester. */}
 return "sent";
}
export function validPublicAuthEmail(email:string):boolean{
 return email.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
export function selfRegistrationAvailable(environment:string):boolean{
 return environment!=="production"||process.env.KOL_CLIENT_SELF_REGISTRATION_ENABLED==="true";
}
