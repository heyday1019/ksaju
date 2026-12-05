"use client";
import Script from "next/script";
import { usePathname } from "next/navigation";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";

export function SiteTelemetry({adsId}:{adsId?:string}) {
  const pathname=usePathname();
  if(pathname?.endsWith("/2027-report"))return null;
  return <><Analytics/><SpeedInsights/>{adsId&&<Script async src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsId}`} crossOrigin="anonymous" strategy="afterInteractive"/>}</>;
}
