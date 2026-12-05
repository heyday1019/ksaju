import { localeUrl, pageMetadata, schemaJson, SITE_ID } from "@/lib/seo";
import { NextIntlClientProvider } from "next-intl";
import en from "../../../messages/en.json";
import { AppChrome } from "@/components/layout/app-chrome";
import { checkoutConfig } from "@/lib/web-report/checkout";
import { calculateChart, sampleBirth } from "@/lib/web-report/chart";
import { ReportForm, Preview } from "@/components/report-2027/form";

const title = "2027 Korean Saju Yearly Report";
const description = "Read a sample Korean saju report for 2027, the Year of the Fire Goat. Try your own January to March preview without signing up.";
export const metadata = { ...pageMetadata("en", "/2027-report", title, description, false), referrer:"no-referrer" as const };

export default function Page() {
  const config=checkoutConfig();
  const checkout=config ? {mode:config.mode, price:config.price}:null;
  const sample=calculateChart(sampleBirth);
  return (
    <NextIntlClientProvider locale="en" messages={en}><AppChrome>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schemaJson({
      "@context": "https://schema.org", "@type": "WebPage", name: title, description,
      url: localeUrl("en", "/2027-report"), inLanguage: "en", isPartOf: { "@id": SITE_ID },
    }) }} />
    <div className="mx-auto w-full max-w-5xl px-5 pb-20 pt-9 sm:px-9 sm:pt-14">
      <div className="relative overflow-hidden rounded-[28px] border border-[#655371] bg-[#23172c] px-6 py-10 text-[#fff6e5] sm:px-12 sm:py-16">
        <span className="pointer-events-none absolute -right-7 -top-12 select-none font-display text-[11rem] text-[#f4c95d]/10 sm:right-3 sm:text-[16rem]" aria-hidden>丁未</span>
        <div className="relative max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#f4cf9e]">KSaju · Year of the Fire Goat</p>
          <h1 className="mt-4 font-display text-4xl font-bold leading-tight sm:text-6xl">Your year, read through Korean saju.</h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-[#e6d3e6]">Explore the 2027 yearly report in English. Try a personalized January–March preview without an account, or read a complete example of the free preview first.</p>
          <div className="mt-7 flex flex-wrap gap-x-5 gap-y-3 text-sm font-semibold">
            <a className="rounded-full bg-[#f4cf9e] px-5 py-3 text-[#23172c] hover:bg-[#ffe1b7]" href="#your-preview">Try my free preview</a>
            <a className="my-auto underline underline-offset-4" href="#sample">See a sample first</a>
          </div>
        </div>
      </div>
      <section id="sample" className="mt-10 scroll-mt-8" aria-labelledby="sample-title">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">No details required</p>
        <h2 id="sample-title" className="mt-2 font-display text-3xl font-bold">A sample 2027 reading</h2>
        <p className="mb-5 mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">This example uses a fictional birth profile. The Day Master is the stem of your birth day. We compare it with 2027 and with a mid-month reference in Korea for each monthly theme.</p>
        <Preview chart={sample} />
      </section>
      <section id="your-preview" className="mt-10 scroll-mt-8" aria-labelledby="personal-title">
        <h2 id="personal-title" className="font-display text-3xl font-bold">Read your own preview</h2>
        <ReportForm checkout={checkout}/>
      </section>
      <section className="mt-11 max-w-3xl space-y-3 rounded-2xl border bg-card/90 p-6 text-sm leading-relaxed text-muted-foreground">
        <h2 className="font-display text-xl font-bold text-foreground">How to read the report</h2>
        <p>Saju is a Korean tradition that uses the year, month, day and hour of birth as four symbolic pillars. For this report, the Fire Goat year follows the traditional start-of-spring boundary in early February, rather than January 1.</p>
        <p>Use a monthly theme as a journal prompt, not a prediction. For example, a theme about taking on commitments can prompt you to check your calendar before saying yes. Don’t use the report to make health, legal or financial decisions.</p>
        <p>Your birth date, time and location setting for this report stay in your browser. A purchase sends only order information to our checkout and PayPal. For payment or refund questions, contact <a className="text-primary underline" href="mailto:contact@blue-ice.kr">contact@blue-ice.kr</a>.</p>
      </section>
    </div>
    </AppChrome></NextIntlClientProvider>
  );
}
