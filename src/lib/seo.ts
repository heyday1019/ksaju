import type { Metadata } from "next";
import { routing } from "@/i18n/routing";

export const SITE = "https://ksaju.me";
export const SITE_ID = SITE + "/#website";
export const ORG_ID = SITE + "/#organization";
export type LocaleParams = { params: Promise<{ locale: string }> };

export function localeUrl(locale: string, path = "/") {
  const prefix = locale === routing.defaultLocale ? "" : "/" + locale;
  return SITE + prefix + (path === "/" ? (prefix ? "" : "/") : path);
}

export function languageUrls(path = "/") {
  return Object.fromEntries([
    ...routing.locales.map(locale => [locale, localeUrl(locale, path)]),
    ["x-default", localeUrl(routing.defaultLocale, path)],
  ]);
}

const ogLocales: Record<string, string> = { en: "en_US", ko: "ko_KR", ja: "ja_JP", "zh-TW": "zh_TW" };
export function pageMetadata(locale: string, path: string, title: string, description: string, localized = true): Metadata {
  const url = localeUrl(locale, path);
  const socialTitle = title.startsWith("KSaju · ") ? title : title + " · KSaju";
  return {
    title: title.startsWith("KSaju · ") ? { absolute: title } : title,
    description,
    alternates: { canonical: url, ...(localized ? { languages: languageUrls(path) } : {}) },
    openGraph: {
      type: "website", siteName: "KSaju", url, title: socialTitle, description,
      locale: ogLocales[locale], images: [{ url: SITE + "/og-default.png", width: 1200, height: 630, alt: "KSaju" }],
    },
    twitter: { card: "summary_large_image", title: socialTitle, description, images: [SITE + "/og-default.png"] },
  };
}

export function schemaJson(value: object) {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
