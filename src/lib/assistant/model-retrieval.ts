import "server-only";
import {isAssistantStaffSearchEnabled} from "@/lib/assistant/preview-gate";
import {requestPublishedArticle} from "@/lib/assistant/model-request";
type Candidate={title:string;body:string;locale:string;audience:string;status:string;kind:string};
// Only called after staff authorization and explicit consent; no external
// request when disabled. The model cannot create content or perform actions.
export async function selectPublishedArticle(question:string,locale:string,articles:Candidate[]):Promise<number|null>{
 return requestPublishedArticle({enabled:isAssistantStaffSearchEnabled()&&process.env.KOL_ASSISTANT_MODEL_ENABLED==="true",
  key:process.env.KOL_OPENAI_API_KEY,model:process.env.KOL_OPENAI_MODEL,question,locale,articles},fetch);
}
