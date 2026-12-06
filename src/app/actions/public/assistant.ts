"use server";
import {requireRole} from "@/lib/auth/roles";
import {isAssistantStaffSearchEnabled,isAssistantClientSearchEnabled} from "@/lib/assistant/preview-gate";
import {findPublicAssistantReply,type AssistantLocale,type AssistantReply,findAssistantAvailability,type AssistantCriteria} from "@/lib/assistant/public-knowledge";

export async function askPublicAssistant(locale:AssistantLocale,question:string,allowModel=false):Promise<AssistantReply>{
 const staffEnabled=isAssistantStaffSearchEnabled();
 const clientEnabled=isAssistantClientSearchEnabled();
 if(!staffEnabled&&!clientEnabled)return {kind:"unavailable"};
 const actor=await requireRole(["super_admin","content_manager","client"]);
 if(!actor.ok)return {kind:"unavailable"};
 const mode=actor.data.role==="client"?(clientEnabled?"client":null):(staffEnabled?"staff":null);
 if(!mode)return {kind:"unavailable"};
 return findPublicAssistantReply(locale,question,mode==="staff"&&allowModel===true,mode);
}

export async function searchAssistantAvailability(criteria:AssistantCriteria):Promise<AssistantReply>{
 const staffEnabled=isAssistantStaffSearchEnabled();
 const clientEnabled=isAssistantClientSearchEnabled();
 if(!staffEnabled&&!clientEnabled)return {kind:"unavailable"};
 const actor=await requireRole(["super_admin","content_manager","client"]);
 if(!actor.ok)return {kind:"unavailable"};
 const mode=actor.data.role==="client"?(clientEnabled?"client":null):(staffEnabled?"staff":null);
 if(!mode)return {kind:"unavailable"};
 return findAssistantAvailability(criteria,mode);
}
