import "server-only";
import {selectPublishedArticle} from "@/lib/assistant/model-retrieval";
import {isSupabaseMode} from "@/lib/data/data-source";
import {createSupabaseServerClient} from "@/lib/supabase/server";
import {isAssistantStaffSearchEnabled,isAssistantClientSearchEnabled} from "@/lib/assistant/preview-gate";
import {requireRole} from "@/lib/auth/roles";
import {createSupabaseServiceRoleClient} from "@/lib/supabase/service-role";
import {getPublicStaysReadResult} from "@/lib/data/public-stays-read";
import {getPublicToursReadResult} from "@/lib/data/public-tours-read";
import {getPublicFoodReadResult} from "@/lib/data/public-catalog-read";
import {getPublicShopReadResult} from "@/lib/data/public-shop-read";
import {getPublicStayInventoryFromSupabase,getPublicTourSchedulesFromSupabase} from "@/lib/data/public-booking-inventory-supabase";

export type AssistantLocale="ru"|"ky"|"en";
type Article={title:string;body:string;source:string|null};
export type Listing={id:string;title:string;location:string;href:string;kind:"stay"|"tour"|"food"|"shop";price:number|null;availability:"check"|"listed_dates"|"unconfirmed";nextDate:string|null;estimate?:{total:number;start:string;end:string|null;guests:number;roomTitle?:string}};
export type AssistantReply={kind:"knowledge";articles:Article[]}|{kind:"catalog";listings:Listing[];limited?:boolean}|{kind:"handoff"|"unavailable"|"not_found"|"invalid_criteria"};
const generic=new Set(["как","что","где","мне","можно","пожалуйста","есть","какие","для","это","найти","найди","подбери","покажи","выбрать","хочу","забронировать","бронь","бронирование","стоимость","цена","цены","наличие","доступность","свободные","номер","номера","отель","отели","жильё","жилье","гостиница","тур","туры","доставка","заказ","еда","товары","the","how","what","where","can","you","please","with","for","are","find","show","book","booking","price","prices","available","availability","hotel","hotels","stay","stays","accommodation","room","rooms","tour","tours","food","delivery","order","shop","goods","мен","кантип","кайда","эмне","болот","үчүн","тап","турак","жай","турлар","баасы","жеткирүү","буйрутма"]);
const tokens=(v:string)=>Array.from(new Set(v.toLowerCase().normalize("NFKC").match(/[a-zа-яёңөү0-9]{3,40}/gi)??[]));
const terms=(v:string)=>tokens(v).filter(x=>!generic.has(x));
function score(query:string,source:string){const value=source.toLowerCase().normalize("NFKC");return terms(query).filter(term=>value.includes(term)).length;}
function safeSource(v:unknown):string|null{
 if(typeof v!=="string"||v.length>600)return null;
 try{const u=new URL(v);return u.protocol==="https:"&&!u.username&&!u.password?u.href:null;}catch{return null;}
}
const sensitive=/(возврат|оплат|плат[её]ж|жалоб|спор|отмен|чуж|статус.*заказ|статус.*брон|refund|payment|cancel|complaint|my (order|booking)|order status|booking status|кайтар|төлөм|даттан|жокко чыгар|менин брон)/i;
const privateData=/(\b\d{6,}\b|[\w.+-]+@[\w.-]+\.[a-z]{2,}|пароль\s*[:=]|password\s*[:=]|сырсөз\s*[:=])/i;
const intent={
 stay:/(жиль|отел|гостиниц|номер|коттедж|турак|мейманкана|hotel|stay|accommodation|room|guesthouse)/i,
 tour:/(тур|экскурс|саякат|tour|excursion|trip)/i,
 food:/(ед[ауые]|блюд|ресторан|тамак|food|meal|restaurant|delivery|доставк|жеткир)/i,
 shop:/(товар|магазин|продукт|товар|дүкөн|shop|goods|product|delivery|доставк|жеткир)/i
};
const guideQuestion=/(^(?:как|что такое|кантип|эмне|how|what is)(?:\s|[?!.,:]|$)|кантип|деген эмне)/i;
const safePrice=(v:number)=>Number.isFinite(v)&&v>0?v:null;
const live=(r:{source:string;ok:boolean;code?:string})=>r.source==="supabase"&&(r.ok||r.code==="empty_result");
const today=()=>new Date(Date.now()+6*60*60*1000).toISOString().slice(0,10);
type SearchScope="staff"|"client";
async function authorizedSearch(scope:SearchScope):Promise<boolean>{
 if(scope==="client")return isAssistantClientSearchEnabled()&&(await requireRole(["client"])).ok;
 return scope==="staff"&&isAssistantStaffSearchEnabled()&&(await requireRole(["super_admin","content_manager"])).ok;
}
export async function findPublicAssistantReply(locale:AssistantLocale,question:string,allowModel=false,scope:SearchScope="staff"):Promise<AssistantReply>{
 if(!["ru","ky","en"].includes(locale)||typeof question!=="string"||question.length>240||question.trim().length<3)return {kind:"not_found"};
 if(!isSupabaseMode()||!await authorizedSearch(scope))return {kind:"unavailable"};
 if(sensitive.test(question)||privateData.test(question))return {kind:"handoff"};
 const query=question.trim();
 try{
  // Client reader has no direct table grant. Select only public published columns, then recheck every row below.
  const db=scope==="client"?createSupabaseServiceRoleClient():await createSupabaseServerClient();if(!db)return {kind:"unavailable"};
  const {data,error}=await db.from("kol_ai_materials_v1").select("material_key,title,body,source_url,locale,audience,status,kind,priority")
    .eq("locale",locale).eq("audience","public").eq("status","published").in("kind",["faq","script","guide","policy"])
    .order("priority",{ascending:true}).limit(100);
  if(error||!Array.isArray(data))return {kind:"unavailable"};
  const publicRows=data.filter(r=>r.locale===locale&&r.audience==="public"&&r.status==="published"&&["faq","script","guide","policy"].includes(r.kind)&&typeof r.title==="string"&&typeof r.body==="string");
  const stay=intent.stay.test(query),tour=intent.tour.test(query),food=intent.food.test(query),shop=intent.shop.test(query);
  const guideKey=/(парол|password|сырсөз|вход|sign.in|кирүү)/i.test(query)?"kol_account_access":stay?"kol_stay_booking":tour?"kol_tour_booking":food||shop?"kol_delivery":/(köl|кёл|кол|көл)/i.test(query)?"kol_intro":"";
  const ranked=publicRows.map(r=>({r,score:score(query,r.title)*3+score(query,r.body)+(guideQuestion.test(query)&&r.material_key===guideKey?20:0)}))
    .filter(x=>x.score>=3).sort((a,b)=>b.score-a.score);
  const articles=()=>({kind:"knowledge" as const,articles:ranked.slice(0,2).map(({r})=>({title:r.title,body:r.body,source:safeSource(r.source_url)}))});
  if(ranked.length&&guideQuestion.test(query))return articles();
  if(stay||tour||food||shop){
   const [stays,tours,foods,goods]=await Promise.all([
    stay?getPublicStaysReadResult():null,tour?getPublicToursReadResult():null,
    food?getPublicFoodReadResult():null,shop?getPublicShopReadResult():null
   ]);
   if([stays,tours,foods,goods].some(r=>r!==null&&!live(r)))return {kind:"unavailable"};
   const listings:Listing[]=[];
   for(const r of stays?.items??[])if(r.status==="active"&&r.slug)listings.push({id:r.id,title:r.title,location:r.location,href:"/stays/"+encodeURIComponent(r.slug),kind:"stay",price:safePrice(r.minPricePerNight),availability:"check",nextDate:null});
   for(const r of tours?.items??[])if(r.status==="active"&&r.slug)listings.push({id:r.id,title:r.title,location:r.location,href:"/tours/"+encodeURIComponent(r.slug),kind:"tour",price:safePrice(r.price),availability:"check",nextDate:null});
   for(const r of foods?.items??[])if(r.status==="active")listings.push({id:r.id,title:r.title,location:"",href:"/delivery?tab=food&q="+encodeURIComponent(r.title),kind:"food",price:safePrice(r.price),availability:"check",nextDate:null});
   for(const r of goods?.items??[])if(r.status==="active")listings.push({id:r.id,title:r.title,location:"",href:"/delivery?tab=shop&q="+encodeURIComponent(r.title),kind:"shop",price:safePrice(r.price),availability:"check",nextDate:null});
   const specific=terms(query);
   // Do not claim matching price, dates, group size or other constraints that
   // were not actually evaluated. Generic searches can show catalogue examples.
   const constrained=/\d|бюджет|дешев|дорог|budget|cheap|under|before|after|арзан|сом|kgs|дата|dates|завтра|tomorrow|эртең/i.test(query);
   if(constrained)return {kind:"not_found"};
   const candidates=listings.map(row=>({row,score:score(query,row.title+" "+row.location)}))
     .filter(x=>!specific.length||x.score===specific.length).sort((a,b)=>b.score-a.score).slice(0,4);
   if(candidates.length){
    const enriched=await Promise.all(candidates.map(async({row})=>{
     if(row.kind==="stay"){
      const result=await getPublicStayInventoryFromSupabase(row.id);
      const dates=result.ok?result.availability.filter(x=>x.status==="available"&&x.date>today()&&x.pricePerNight>0).map(x=>x.date).sort():[];
      return {...row,availability:dates.length?"listed_dates" as const:"unconfirmed" as const,nextDate:dates[0]??null};
     }
     if(row.kind==="tour"){
      const result=await getPublicTourSchedulesFromSupabase(row.id);
      const dates=result.ok?result.schedules.filter(x=>x.status==="available"&&x.capacity>x.bookedSeats&&x.date>today()).map(x=>x.date).sort():[];
      return {...row,availability:dates.length?"listed_dates" as const:"unconfirmed" as const,nextDate:dates[0]??null};
     }
     return row;
    }));
    return {kind:"catalog",listings:enriched};
   }
   return {kind:"not_found"};
  }
  if(ranked.length)return articles();
  if(scope==="staff"&&allowModel===true){
   const index=await selectPublishedArticle(query,locale,publicRows);
   if(index!==null){const r=publicRows[index];return {kind:"knowledge",articles:[{title:r.title,body:r.body,source:safeSource(r.source_url)}]};}
  }
  return {kind:"not_found"};
 }catch{return {kind:"unavailable"};}
}

export type AssistantCriteria = {kind:"stay"|"tour";location:string;start:string;end:string;guests:number;budget:number|null};
const dayMs=86400000;
function day(value:unknown):number|null{
 if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))return null;
 const ms=Date.parse(value+"T00:00:00Z");
 return Number.isFinite(ms)&&new Date(ms).toISOString().slice(0,10)===value?ms:null;
}
const cents=(n:number)=>Number.isFinite(n)&&n>0&&n<=1e9?Math.round(n*100):null;
export async function findAssistantAvailability(criteria:AssistantCriteria,scope:SearchScope="staff"):Promise<AssistantReply>{
 if(!isSupabaseMode()||!await authorizedSearch(scope))return {kind:"unavailable"};
 if(!criteria||!["stay","tour"].includes(criteria.kind)||typeof criteria.location!=="string"||criteria.location.length>80||
    !Number.isSafeInteger(criteria.guests)||criteria.guests<1||criteria.guests>100||
    (criteria.budget!==null&&(typeof criteria.budget!=="number"||cents(criteria.budget)===null)))return {kind:"invalid_criteria"};
 const start=day(criteria.start),end=criteria.kind==="stay"?day(criteria.end):start;
 const now=day(today())!;
 if(start===null||end===null||start<=now||end>now+89*dayMs||
    (criteria.kind==="stay"&&(end<=start||end-start>60*dayMs)))return {kind:"invalid_criteria"};
 const budget=criteria.budget===null?null:cents(criteria.budget);
 const location=criteria.location.trim().normalize("NFKC").toLocaleLowerCase();
 const match=(row:{location:string;title:string})=>!location||(row.location+" "+row.title).normalize("NFKC").toLocaleLowerCase().includes(location);
 try{
  const catalogue=criteria.kind==="stay"?await getPublicStaysReadResult():await getPublicToursReadResult();
  if(!live(catalogue))return {kind:"unavailable"};
  const all=catalogue.items.filter(row=>row.status==="active"&&row.slug&&match(row));
  // Bound fanout; expose partial search explicitly rather than claim global absence.
  const candidates=all.slice(0,12);
  const nights=criteria.kind==="stay"?Array.from({length:(end-start)/dayMs},(_,i)=>new Date(start+i*dayMs).toISOString().slice(0,10)):[];
  let readFailed=false;
  const results=await Promise.all(candidates.map(async(row):Promise<Listing|null>=>{
   const base={id:row.id,title:row.title,location:row.location,href:(criteria.kind==="stay"?"/stays/":"/tours/")+encodeURIComponent(row.slug),kind:criteria.kind,price:null,availability:"listed_dates" as const,nextDate:criteria.start};
   if(criteria.kind==="stay"&&"minPricePerNight" in row){
    const inventory=await getPublicStayInventoryFromSupabase(row.id);
    if(!inventory.ok){readFailed=true;return null;}
    const options=inventory.rooms.filter(room=>room.status==="active"&&room.capacity>=criteria.guests).flatMap(room=>{
      const slots=inventory.availability.filter(slot=>slot.roomId===room.id);
      const rates=nights.map(date=>slots.find(slot=>slot.date===date&&slot.status==="available"));
      if(rates.some(rate=>!rate||cents(rate.pricePerNight)===null))return [];
      const total=rates.reduce((sum,rate)=>sum+cents(rate!.pricePerNight)!,0);
      return Number.isSafeInteger(total)&&(budget===null||total<=budget)?[{room,total}]:[];
    }).sort((a,b)=>a.total-b.total);
    if(!options.length)return null;
    return {...base,estimate:{total:options[0].total/100,start:criteria.start,end:criteria.end,guests:criteria.guests,roomTitle:options[0].room.title}};
   }
   if(criteria.kind==="tour"&&"price" in row){
    const schedule=await getPublicTourSchedulesFromSupabase(row.id);
    if(!schedule.ok){readFailed=true;return null;}
    const unit=cents(row.price);
    if(unit===null)return null;
    const total=unit*criteria.guests;
    if(!Number.isSafeInteger(total)||(budget!==null&&total>budget)||!schedule.schedules.some(s=>s.date===criteria.start&&s.status==="available"&&s.capacity-s.bookedSeats>=criteria.guests))return null;
    return {...base,estimate:{total:total/100,start:criteria.start,end:null,guests:criteria.guests}};
   }
   return null;
  }));
  const matches=results.filter((x):x is Listing=>x!==null).sort((a,b)=>a.estimate!.total-b.estimate!.total);
  if(readFailed&&!matches.length)return {kind:"unavailable"};
  return {kind:"catalog",listings:matches.slice(0,4),limited:readFailed||all.length>candidates.length||matches.length>4};
 }catch{return {kind:"unavailable"};}
}
