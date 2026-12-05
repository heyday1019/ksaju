import type { MetadataRoute } from "next";
import { publishedSlugs } from "@/lib/card-guides";
import { languageUrls, localeUrl } from "@/lib/seo";
import { routing } from "@/i18n/routing";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/inyeon", "/tarot", "/tarot/spread", "/cards", "/about", "/faq", "/privacy", "/terms",
    ...publishedSlugs().map(slug => `/cards/${slug}`)];
  // Avoid stamping every URL with build time. Omit lastmod when there is no reliable per-page date.
  return [...paths.flatMap(path => routing.locales.map(locale => ({
    url: localeUrl(locale, path), alternates: { languages: languageUrls(path) },
  }))), { url: localeUrl("en", "/2027-report") }];
}
