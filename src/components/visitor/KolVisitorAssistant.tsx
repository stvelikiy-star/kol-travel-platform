"use client";
import Link from "next/link";
import {askPublicAssistant,searchAssistantAvailability} from "@/app/actions/public/assistant";
import type {AssistantReply} from "@/lib/assistant/public-knowledge";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Locale = "ru" | "ky" | "en";
const wording = {
  ru: { filter:"Подбор по датам",stay:"Жильё",tour:"Туры",location:"Место или название",start:"Дата начала",end:"Дата выезда",guests:"Гостей / участников",budget:"Общий бюджет, сом (необязательно)",estimate:"Расчёт по выбранным датам, сом",invalid:"Проверьте даты, количество гостей и бюджет. Даты должны быть в пределах ближайших 89 дней.",empty:"Подходящих предложений в проверенной части каталога нет.",partial:"Показана только проверенная часть каталога.", teaser:"Я тут, если что", title:"Помощник KÖL", welcome:"Привет! Помогу найти нужный раздел КЁЛь.", limit:"Только для сотрудников. Поиск опубликованных инструкций и каталога; генеративный ИИ не подключён.", question:"Ваш вопрос", submit:"Найти ответ", busy:"Ищу…", notFound:"По опубликованным материалам ответа нет. Обратитесь в поддержку.", handoff:"Для этого вопроса нужна помощь сотрудника.", unavailable:"Данные сейчас недоступны.", source:"Источник", price:"Цена в каталоге, сом", from:"От", date:"Ближайшая опубликованная дата", noDates:"Даты пока не подтверждены", check:"Проверить даты и условия", privacy:"Не отправляйте пароли, реквизиты или персональные данные.", caution:"Цены и свободные даты подтверждаются только партнёрами.", close:"Закрыть", open:"Открыть помощника", dismiss:"Скрыть подсказку", links:[["Найти жильё","/stays"],["Туры","/tours"],["Доставка","/delivery"],["Контакты","/contacts"]] },
  ky: { filter:"Күндөр боюнча издөө",stay:"Турак жай",tour:"Турлар",location:"Жер же аталыш",start:"Башталган күн",end:"Кетүү күнү",guests:"Коноктор / катышуучулар",budget:"Жалпы бюджет, сом (милдеттүү эмес)",estimate:"Тандалган күндөр боюнча эсеп, сом",invalid:"Күндөрдү, коноктордун санын жана бюджетти текшериңиз. Күндөр кийинки 89 күндүн ичинде болушу керек.",empty:"Текшерилген каталог бөлүгүндө ылайыктуу сунуштар жок.",partial:"Каталогдун текшерилген бөлүгү гана көрсөтүлдү.", teaser:"Жардам керекпи?", title:"KÖL жардамчысы", welcome:"Салам! Керектүү бөлүмдү табууга жардам берем.", limit:"Кызматкерлер үчүн гана. Жарыяланган нускамалар жана каталог боюнча издөө; генеративдик AI кошула элек.", question:"Сурооңуз", submit:"Жооп табуу", busy:"Издөөдө…", notFound:"Жарыяланган материалдарда жооп жок. Колдоо кызматына кайрылыңыз.", handoff:"Бул суроо боюнча кызматкердин жардамы керек.", unavailable:"Маалымат азыр жеткиликсиз.", source:"Булак", price:"Каталогдогу баа, сом", from:"Баштап", date:"Жарыяланган эң жакын күн", noDates:"Күндөр азырынча ырасталган жок", check:"Күндөрдү жана шарттарды текшерүү", privacy:"Сырсөздөрдү, төлөм реквизиттерин же жеке маалыматтарды жөнөтпөңүз.", caution:"Бааларды жана бош күндөрдү өнөктөштөр гана ырастайт.", close:"Жабуу", open:"Жардамчыны ачуу", dismiss:"Кеңешти жашыруу", links:[["Турак жай","/stays"],["Турлар","/tours"],["Жеткирүү","/delivery"],["Байланыш","/contacts"]] },
  en: { filter:"Search by dates",stay:"Accommodation",tour:"Tours",location:"Location or name",start:"Start date",end:"Check-out date",guests:"Guests / participants",budget:"Total budget, KGS (optional)",estimate:"Estimate for selected dates, KGS",invalid:"Check dates, group size and budget. Dates must be within the next 89 days.",empty:"No matching offers in the checked catalog.",partial:"Only the checked part of the catalog is shown.", teaser:"Need a hand?", title:"KÖL assistant", welcome:"Hello! I'll help you find the right section of KÖL.", limit:"Staff only. Search published instructions and the catalogue; generative AI is not connected.", question:"Your question", submit:"Find answer", busy:"Searching…", notFound:"No answer in published materials. Contact support.", handoff:"This question needs help from a staff member.", unavailable:"Data is currently unavailable.", source:"Source", price:"Catalogue price, KGS", from:"From", date:"Next published date", noDates:"Dates are not confirmed", check:"Check dates and terms", privacy:"Do not send passwords, payment details or personal information.", caution:"Only partners can confirm prices and available dates.", close:"Close", open:"Open assistant", dismiss:"Dismiss tip", links:[["Stays","/stays"],["Tours","/tours"],["Delivery","/delivery"],["Contact","/contacts"]] }
} as const;
const excluded = ["/admin","/editor","/partner","/client","/courier","/owner","/team","/login","/register","/cart","/checkout","/presentation","/design-system","/account-blocked","/not-authorized"];
export function KolVisitorAssistant({workspace=false,modelConfigured=false,clientMode=false}:{workspace?:boolean;modelConfigured?:boolean;clientMode?:boolean}={}) {
  const path=usePathname() || "/";
  const hidden=workspace ? (clientMode ? path!=="/client" : !["/admin/ai","/editor/ai"].includes(path)) : excluded.some(prefix => path===prefix || path.startsWith(prefix+"/"));
  const [locale,setLocale]=useState<Locale>("ru");
  const [open,setOpen]=useState(false);
  const [teaser,setTeaser]=useState(false);
  const button=useRef<HTMLButtonElement>(null);
  const [question,setQuestion]=useState("");
  const [allowModel,setAllowModel]=useState(false);
  const [reply,setReply]=useState<{locale:Locale;value:AssistantReply}|null>(null);
  const [busy,setBusy]=useState(false);
  const requestActive=useRef(false);
  const [kind,setKind]=useState<"stay"|"tour">("stay");
  async function filterSearch(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(requestActive.current)return;
    const form=new FormData(event.currentTarget);
    requestActive.current=true;setBusy(true);setReply(null);
    try{
      const budget=String(form.get("budget")??"");
      const value=await searchAssistantAvailability({kind,location:String(form.get("location")??""),start:String(form.get("start")??""),end:String(form.get("end")??""),guests:Number(form.get("guests")),budget:budget?Number(budget):null});
      setReply({locale,value});
    }catch{setReply({locale,value:{kind:"unavailable"}});}
    finally{requestActive.current=false;setBusy(false);}
  }
  async function search(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(requestActive.current||question.trim().length<3)return;
    requestActive.current=true;setBusy(true);setReply(null);
    try{const value=await askPublicAssistant(locale,question.trim(),!clientMode&&modelConfigured&&allowModel);setReply({locale,value});}
    catch{setReply({locale,value:{kind:"unavailable"}});}
    finally{requestActive.current=false;setBusy(false);}
  }
  useEffect(() => {
    const read=()=>{ const value=document.documentElement.dataset.kolLocale || localStorage.getItem("kol-locale");setLocale(value==="en"||value==="ky"?value:"ru");};
    read();
    const observer=new MutationObserver(read);
    observer.observe(document.documentElement,{attributes:true,attributeFilter:["data-kol-locale"]});
    return ()=>observer.disconnect();
  },[]);
  useEffect(()=>{
    if(hidden||workspace)return;
    try { if(sessionStorage.getItem("kol-assistant-invited")==="1")return; } catch {}
    const id=window.setTimeout(()=>{setTeaser(true);try{sessionStorage.setItem("kol-assistant-invited","1");}catch{}},6000);
    return ()=>window.clearTimeout(id);
  },[hidden,workspace]);
  useEffect(()=>{
    if(!open)return;
    const escape=(e:KeyboardEvent)=>{if(e.key==="Escape"){setOpen(false);button.current?.focus();}};
    window.addEventListener("keydown",escape);
    return ()=>window.removeEventListener("keydown",escape);
  },[open]);
  if(hidden)return null;
  const t=wording[locale];
  return <div translate="no" data-i18n-ignore="true" className={workspace?"relative w-full max-w-sm":"pointer-events-none fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-3 z-[110] sm:bottom-20 sm:right-5"}>
    {open&&<section aria-label={t.title} className="pointer-events-auto mb-3 flex h-[min(70dvh,31rem)] w-[min(calc(100vw-1.5rem),23rem)] max-w-full flex-col overflow-hidden rounded-3xl border border-primary/20 bg-white shadow-[0_25px_65px_rgba(11,62,65,.23)]">
      <header className="flex items-center justify-between bg-linear-to-r from-primary to-secondary px-5 py-4 text-white">
        <div><p className="text-xs tracking-widest text-white/80">KÖL · ISSYK-KUL</p><h2 className="text-lg font-bold">{t.title}</h2></div>
        <button type="button" aria-label={t.close} onClick={()=>{setOpen(false);button.current?.focus();}} className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-2xl hover:bg-white/25">×</button>
      </header>
      <div className="flex-1 space-y-4 overflow-y-auto bg-linear-to-b from-[#edf9f8] to-white p-4">
        <p className="max-w-[90%] rounded-2xl rounded-tl-sm bg-white p-4 text-sm leading-6 shadow-sm">{t.welcome}</p>
        <nav className="grid grid-cols-2 gap-2" aria-label={t.title}>{t.links.map(([label,href])=><Link key={href} href={href} onClick={()=>setOpen(false)} className="flex min-h-16 items-center justify-center rounded-2xl border border-primary/15 bg-white px-3 text-center text-sm font-semibold text-secondary shadow-sm transition hover:border-primary hover:bg-lake-light">{label}</Link>)}</nav>
        <form onSubmit={search} className="space-y-2">
          <label className="grid gap-1 text-xs font-semibold text-secondary">{t.question}
            <input value={question} onChange={e=>setQuestion(e.target.value)} minLength={3} maxLength={240} required className="min-w-0 rounded-xl border border-border bg-white px-3 py-3 text-base text-slate-900"/>
          </label>
          <p className="text-xs leading-5 text-muted">{t.privacy}</p>
          {modelConfigured&&<label className="flex items-start gap-2 text-xs text-muted"><input type="checkbox" checked={allowModel} onChange={e=>setAllowModel(e.target.checked)} />{locale==="ru"?"Разрешить передать внешней модели OpenAI только разрешённые общие поисковые слова и фрагменты опубликованной инструкции, если обычный поиск не найдёт ответ (при подключённой модели).":locale==="ky"?"Кадимки издөө жооп таппаса, OpenAI тышкы моделине уруксат берилген жалпы издөө сөздөрүн жана жарыяланган нускаманын үзүндүлөрүн гана жөнөтүүгө уруксат берем (модель туташкан болсо).":"Allow sending only approved generic search words and published guide excerpts to the external OpenAI model if regular search fails (when the model is connected)."}</label>}
          <button disabled={busy} type="submit" className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white disabled:opacity-50">{busy?t.busy:t.submit}</button>
        </form>
        <details className="rounded-xl border border-primary/15 bg-white p-3">
          <summary className="cursor-pointer text-sm font-semibold text-secondary">{t.filter}</summary>
          <form onSubmit={filterSearch} className="mt-3 grid gap-2 text-xs" data-assistant-filter>
            <select aria-label={t.filter} value={kind} onChange={e=>setKind(e.target.value==="tour"?"tour":"stay")} className="rounded-lg border border-border p-2"><option value="stay">{t.stay}</option><option value="tour">{t.tour}</option></select>
            <label className="grid gap-1">{t.location}<input name="location" maxLength={80} className="rounded-lg border border-border p-2" /></label>
            <label className="grid gap-1">{t.start}<input name="start" required type="date" className="min-w-0 rounded-lg border border-border p-2" /></label>
            {kind==="stay"&&<label className="grid gap-1">{t.end}<input name="end" required type="date" className="min-w-0 rounded-lg border border-border p-2" /></label>}
            <label className="grid gap-1">{t.guests}<input name="guests" required type="number" min={1} max={100} defaultValue={2} className="rounded-lg border border-border p-2" /></label>
            <label className="grid gap-1">{t.budget}<input name="budget" type="number" min={1} step="0.01" className="rounded-lg border border-border p-2" /></label>
            <button type="submit" disabled={busy} className="rounded-xl bg-primary px-3 py-2 font-semibold text-white disabled:opacity-50">{busy?t.busy:t.filter}</button>
          </form>
        </details>
        {reply?.locale===locale&&<div aria-live="polite" className="space-y-2">
          {reply.value.kind==="knowledge"?reply.value.articles.map((article,i)=><article key={i} className="rounded-xl border border-border bg-white p-3 text-sm">
            <h3 className="font-semibold">{article.title}</h3><p className="mt-2 whitespace-pre-wrap wrap-break-word">{article.body}</p>
            {article.source&&<a href={article.source} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-primary underline">{t.source}</a>}
          </article>):reply.value.kind==="catalog"?<>{reply.value.limited&&<p className="text-xs text-muted">{t.partial}</p>}{!reply.value.listings.length&&<p className="text-sm">{t.empty}</p>}{reply.value.listings.map(item=><article key={item.kind+item.id} className="rounded-xl border border-border bg-white p-3 text-sm">
            <h3 className="font-semibold">{item.title}</h3><p>{item.location}</p>{item.price!==null&&<p>{t.price}: {item.kind==="stay"?t.from+" ":""}{item.price}</p>}{item.estimate&&<div className="mt-2" data-assistant-estimate><p>{t.estimate}: {item.estimate.total}</p><p>{item.estimate.start}{item.estimate.end?" — "+item.estimate.end:""} · {t.guests}: {item.estimate.guests}</p>{item.estimate.roomTitle&&<p>{item.estimate.roomTitle}</p>}</div>}{item.nextDate&&!item.estimate?<p>{t.date}: {item.nextDate}</p>:item.availability==="unconfirmed"?<p>{t.noDates}</p>:null}<Link href={item.href} onClick={()=>setOpen(false)} className="text-primary underline">{t.check}</Link>
          </article>)}</>:<div className="rounded-xl bg-white p-3 text-sm"><p>{reply.value.kind==="handoff"?t.handoff:reply.value.kind==="unavailable"?t.unavailable:reply.value.kind==="invalid_criteria"?t.invalid:t.notFound}</p><Link href="/contacts?source=assistant#support-form" onClick={()=>setOpen(false)} className="text-primary underline">{t.links[3][0]}</Link></div>}
        </div>}
        <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-950">{t.caution}</p>
      </div>
      <footer className="border-t border-border px-4 py-3 text-xs leading-5 text-muted">{clientMode?(locale==="ru"?"Поиск по опубликованным предложениям и инструкциям. Для помощи обратитесь к оператору.":locale==="ky"?"Жарыяланган сунуштар жана нускамалар боюнча издөө. Жардам үчүн операторго кайрылыңыз.":"Search published offers and guides. Contact an operator for help."): {modelConfigured?(locale==="ru"?"Только для сотрудников. Поиск по опубликованным материалам; внешняя модель используется только с согласия.":locale==="ky"?"Кызматкерлер үчүн гана. Жарыяланган материалдар боюнча издөө; тышкы модель макулдук менен гана колдонулат.":"Staff only. Published material search; external model use requires consent."):t.limit}}</footer>
    </section>}
    <div className="pointer-events-auto flex items-center justify-end gap-2">
      {teaser&&!open&&<div className="flex items-center gap-1 rounded-full border border-primary/15 bg-white px-2 py-1 shadow-lg">
        <button type="button" onClick={()=>{setOpen(true);setTeaser(false);}} className="min-h-10 px-2 text-xs font-semibold text-secondary sm:text-sm">{t.teaser}</button>
        <button type="button" onClick={()=>setTeaser(false)} aria-label={t.dismiss} className="flex h-8 w-8 items-center justify-center rounded-full text-lg text-muted hover:bg-lake-light">×</button>
      </div>}
      <button ref={button} type="button" aria-label={open?t.close:t.open} aria-expanded={open} onClick={()=>{setOpen(!open);setTeaser(false);}} className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-white/50 bg-primary text-white shadow-[0_10px_30px_rgba(15,143,140,.35)] transition hover:-translate-y-1 hover:bg-secondary">
        {open?<span className="text-3xl">×</span>:<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className="h-7 w-7"><path d="M4 5.5A4.5 4.5 0 0 1 8.5 1h7A4.5 4.5 0 0 1 20 5.5v9a4.5 4.5 0 0 1-4.5 4.5H9L4 22v-5A4.5 4.5 0 0 1 2 13V7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/><path d="M8 10h8" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="1 3"/></svg>}
      </button>
    </div>
  </div>;
}
