"use server";
import {requireRole} from "@/lib/auth/roles";
import {isAssistantStaffSearchEnabled} from "@/lib/assistant/preview-gate";
import {findPublicAssistantReply,type AssistantLocale,type AssistantReply,findAssistantAvailability,type AssistantCriteria} from "@/lib/assistant/public-knowledge";

export async function askPublicAssistant(locale:AssistantLocale,question:string):Promise<AssistantReply>{
  if(!isAssistantStaffSearchEnabled()) return {kind:"unavailable"};
  const actor=await requireRole(["super_admin","content_manager"]);
  if(!actor.ok) return {kind:"unavailable"};
  return findPublicAssistantReply(locale,question);
}

export async function searchAssistantAvailability(criteria:AssistantCriteria):Promise<AssistantReply>{
 if(!isAssistantStaffSearchEnabled())return {kind:"unavailable"};
 const actor=await requireRole(["super_admin","content_manager"]);
 if(!actor.ok)return {kind:"unavailable"};
 return findAssistantAvailability(criteria);
}
