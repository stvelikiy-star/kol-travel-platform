"use server";
import {requireRole} from "@/lib/auth/roles";
import {isAssistantStaffSearchEnabled,isAssistantClientSearchEnabled} from "@/lib/assistant/preview-gate";
import {findPublicAssistantReply,type AssistantLocale,type AssistantReply,findAssistantAvailability,type AssistantCriteria} from "@/lib/assistant/public-knowledge";

async function scope():Promise<"staff"|"client"|null>{
 const staff=isAssistantStaffSearchEnabled(),client=isAssistantClientSearchEnabled();
 if(!staff&&!client)return null;
 const actor=await requireRole(["super_admin","content_manager","client"]);
 if(!actor.ok)return null;
 return actor.data.role==="client"?(client?"client":null):(staff?"staff":null);
}

export async function askPublicAssistant(locale:AssistantLocale,question:string,allowModel=false):Promise<AssistantReply>{
 const mode=await scope();
 if(!mode)return {kind:"unavailable"};
 return findPublicAssistantReply(locale,question,mode==="staff"&&allowModel===true,mode);
}

export async function searchAssistantAvailability(criteria:AssistantCriteria):Promise<AssistantReply>{
 const mode=await scope();
 if(!mode)return {kind:"unavailable"};
 return findAssistantAvailability(criteria,mode);
}
