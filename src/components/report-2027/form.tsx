"use client";
import { useEffect,useRef,useState,type FormEvent } from "react";
import type { Chart2027 } from "@/lib/web-report/chart";
import { downloadReportPdf } from "@/lib/web-report/pdf";

type Library=Record<string,{title:string;body:string;practice:string;watchFor:string}>;
type Checkout={mode:"sandbox"|"live";price:"1.00"|"1.99"} | null;
const stash="ksaju-report-2027:session-preview";
const btn="rounded-full border border-border px-4 py-2 text-sm font-semibold focus-visible:outline-2 disabled:opacity-50";
const input="mt-1 min-h-11 w-full rounded-xl border border-border bg-background p-2.5 text-foreground";
const zones=["UTC","America/New_York","America/Chicago","America/Los_Angeles","America/Toronto","America/Sao_Paulo","Europe/London","Europe/Paris","Europe/Berlin","Asia/Seoul","Asia/Tokyo","Asia/Taipei","Asia/Hong_Kong","Asia/Manila","Asia/Jakarta","Asia/Kolkata","Australia/Sydney","Pacific/Auckland"];

export function Preview({chart}:{chart:Chart2027}) {
  return <div className="space-y-4">
    <p className="rounded-xl border border-border bg-card/95 p-4 text-sm leading-relaxed"><strong>{chart.dayMasterName} Day Master</strong><br/>{chart.yearTheme}</p>
    <div className="grid gap-3 md:grid-cols-3">{chart.freeMonths.map(m=><article key={m.month} className="rounded-2xl border border-border bg-card/95 p-5">
      <p className="text-xs font-bold uppercase tracking-widest text-primary">{m.month}</p>
      <h3 className="mt-2 font-display text-lg font-bold">{m.title}</h3><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{m.body}</p>
      <p className="mt-3 text-sm"><strong>Try:</strong> {m.practice}</p>
    </article>)}</div>
  </div>;
}

async function api(action:string, body:object={}) {
  const r=await fetch(`/api/report-2027/${action}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store",referrerPolicy:"no-referrer"});
  const data=await r.json(); if(!r.ok)throw Error(data.error??"Checkout is unavailable."); return data;
}
export function ReportForm({checkout}:{checkout:Checkout}) {
  const [chart,setChart]=useState<Chart2027|null>(null),[library,setLibrary]=useState<Library|null>(null);
  const [message,setMessage]=useState(""),[busy,setBusy]=useState(false),[pending,setPending]=useState(false),[receipt,setReceipt]=useState(false),[ready,setReady]=useState(false);
  const [timezone,setTimezone]=useState(""), initialized=useRef(false), gate=useRef(false);
  async function showPaid() {const data=await api("content");setLibrary(data.library);setReceipt(true);}
  useEffect(()=>{
    if(initialized.current)return;initialized.current=true;
    if(!checkout)return;
    const q=new URLSearchParams(location.search),order=q.get("token"),canceled=q.get("canceled")==="1";
    if(order||canceled)history.replaceState(null,"",location.pathname);
    async function resume(){
      try{
        const state=await api("state");setReceipt(state.receipt);setPending(state.pending);setReady(true);
        if(order||canceled){try{const raw=sessionStorage.getItem(stash);if(raw)setChart(JSON.parse(raw));sessionStorage.removeItem(stash);}catch{}}
        if(state.receipt){await showPaid();return;}
        if(order&&state.pending){await api("capture",{order});setReceipt(true);setPending(false);await showPaid();setMessage("Payment confirmed. Your full report is ready.");}
        else if(order)setMessage("No open order was found in this browser. Contact support if you were charged.");
        else if(canceled)setMessage("You returned from PayPal without completing checkout. You can check or discard the open order.");
      }catch(err){setMessage(err instanceof Error?err.message:"Could not verify payment.");}
    }
    void resume();
  },[checkout]);
  async function work(fn:()=>Promise<void>) {
    if(gate.current)return;gate.current=true;setBusy(true);setMessage("");
    try{await fn();}catch(err){setMessage(err instanceof Error?err.message:"Something went wrong. Try again.");}finally{gate.current=false;setBusy(false);}
  }
  function submit(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();const field=(id:string)=>e.currentTarget.querySelector<HTMLInputElement>(`#${id}`)?.value??"";
    const date=field("report-birth-date"),time=field("report-birth-time"),zone=field("report-birth-zone");
    void work(async()=>{
      const {calculateChart}=await import("@/lib/web-report/chart");
      setChart(calculateChart({date,time,timezone:zone}));
      setMessage("Your reading is ready below.");
    });
  }
  const full=chart&&library ? chart.paidMonths.flatMap(m=>{const p=library[m.themeKey];return p?[{...p,month:m.month,branchNote:m.branchNote}]:[];}):[];
  return <div className="mt-3 space-y-5">
    <p className="text-sm text-muted-foreground">Enter your local birth date and time zone. Birth time is optional. No KSaju or Toss account is needed.</p>
    <form onSubmit={submit} autoComplete="off" className="rounded-2xl border bg-card/95 p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="text-sm font-semibold">Birth date<input className={input} type="date" id="report-birth-date" required min="1900-01-01" max="2050-12-31" /></label>
        <label className="text-sm font-semibold">Birth time (optional)<input className={input} type="time" id="report-birth-time" /></label>
        <label className="text-sm font-semibold">Birth time zone<input className={input} id="report-birth-zone" value={timezone} required list="report-time-zones" onFocus={()=>{if(!timezone)setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC");}} onChange={e=>setTimezone(e.target.value)} placeholder="e.g. Europe/London" spellCheck={false}/></label>
        <datalist id="report-time-zones">{zones.map(z=><option key={z} value={z}/>)}</datalist>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button className={`${btn} bg-primary text-primary-foreground`} disabled={busy} type="submit">Show January–March</button>
        <button type="button" className={btn} onClick={()=>{setTimezone(Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC");}}>Use my device time zone</button>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Use the time zone where you were born, which may differ from your current one. If you leave the time blank, we use noon to convert the date and omit the Hour Pillar.</p>
    </form>
    {chart&&<Preview chart={chart}/>}
    <section className="rounded-2xl border border-border bg-card/95 p-5 sm:p-6" aria-labelledby="paid-title">
      <p className="text-xs font-bold uppercase tracking-widest text-primary">Full report</p>
      <h3 id="paid-title" className="mt-2 font-display text-xl font-bold">April–December and a PDF to keep</h3>
      <p className="mt-2 text-sm text-muted-foreground">Nine more monthly readings with a practical prompt and something to watch for. The PDF includes all 12 months in English.</p>
      {!checkout?<p className="mt-3 text-sm font-semibold">Checkout is not open yet. The free preview is available above.</p>:<>
        <p className="mt-3 text-sm font-semibold">${checkout.price} USD once. {checkout.mode==="sandbox"?"PayPal sandbox only; no real charge.":"No subscription."}</p>
        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">Your purchase can be reopened in this browser while its receipt cookie remains (up to one year). Download the PDF for a permanent copy. If your receipt is lost, contact support with your PayPal transaction reference. PayPal decides whether guest card checkout is available.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          {!receipt&&!pending&&<button className={`${btn} bg-primary text-primary-foreground`} type="button" disabled={!chart||busy||!ready} onClick={()=>void work(async()=>{if(!chart)return;try{sessionStorage.setItem(stash,JSON.stringify(chart));}catch{}const order=await api("start");setPending(true);location.assign(order.redirect);})}>Continue to PayPal</button>}
          {(receipt||pending)&&!library&&<button type="button" className={btn} disabled={busy} onClick={()=>void work(async()=>{if(!receipt){await api("capture");setReceipt(true);setPending(false);}await showPaid();setMessage("Purchase confirmed. If needed, enter your birth details again.");})}>Check my payment</button>}
          {pending&&<button type="button" className={btn} disabled={busy} onClick={()=>void work(async()=>{await api("discard");setPending(false);try{sessionStorage.removeItem(stash);}catch{}setMessage("Unapproved checkout cleared.");})}>Discard open checkout</button>}
          {full.length===9&&chart&&<button className={`${btn} bg-primary text-primary-foreground`} type="button" onClick={()=>downloadReportPdf({title:"KSaju: Your 2027 Saju Report",subtitle:`${chart.dayMasterName} Day Master | For entertainment and reflection`,sections:[{title:"The year ahead",body:[chart.yearTheme]},...chart.freeMonths.map(x=>({title:`${x.month}: ${x.title}`,body:[x.body,`Try: ${x.practice}`]})),...full.map(x=>({title:`${x.month}: ${x.title}`,body:[x.body,`Try: ${x.practice}`,`Watch for: ${x.watchFor}`,...(x.branchNote?[x.branchNote]:[])]}))]},"KSaju-2027-Report.pdf")}>Download my PDF</button>}
        </div>
        {!chart&&!receipt&&!pending&&<p className="mt-2 text-xs text-muted-foreground">Generate your free preview to continue.</p>}
        {library&&!chart&&<p className="mt-2 text-xs text-muted-foreground">Purchase confirmed. Enter your birth details above to build your report.</p>}
      </>}
    </section>
    <p role="status" aria-live="polite" className="text-sm">{busy?"One moment…":message}</p>
    {full.length===9&&<section className="space-y-4" aria-label="April through December">{full.map(m=><article key={m.month} className="space-y-2 rounded-2xl border bg-card/95 p-5 text-sm leading-relaxed">
      <p className="text-xs font-bold uppercase tracking-widest text-primary">{m.month}</p><h3 className="font-display text-lg font-bold">{m.title}</h3><p>{m.body}</p><p><strong>Try:</strong> {m.practice}</p><p><strong>Watch for:</strong> {m.watchFor}</p>{m.branchNote&&<p className="text-muted-foreground">{m.branchNote}</p>}
    </article>)}</section>}
  </div>;
}
