import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { AppChrome } from "@/components/layout/app-chrome";
import { ORG_ID, SITE, SITE_ID, schemaJson } from "@/lib/seo";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

type Props = {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
};

export default async function LocaleLayout({ children, params }: Props) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  const messages = await getMessages();
  const t = await getTranslations({ locale, namespace: "SiteHeader" });

  return (
    <NextIntlClientProvider locale={locale} messages={messages}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schemaJson({
        "@context": "https://schema.org",
        "@graph": [
          { "@type": "Organization", "@id": ORG_ID, name: "KSaju", url: SITE + "/",
            logo: SITE + "/apple-touch-icon.png", email: "ksaju.me@gmail.com", sameAs: ["https://ko-fi.com/ksaju"] },
          { "@type": "WebSite", "@id": SITE_ID, name: "KSaju", url: SITE + "/",
            inLanguage: routing.locales, publisher: { "@id": ORG_ID } },
          { "@type": "WebApplication", "@id": SITE + "/#app", name: "KSaju", url: SITE + "/",
            applicationCategory: "LifestyleApplication", operatingSystem: "Web", isAccessibleForFree: true,
            publisher: { "@id": ORG_ID } },
        ],
      }) }} />
      <AppChrome
        locale={locale}
        headerLabels={{ mySaju: t("mySaju"), inyeon: t("inyeon"), tarot: t("tarot"), cardGuides: t("cardGuides"), language: t("language"), navigation: t("navigation") }}
        showLocaleSwitcher
      >
        {children}
      </AppChrome>
    </NextIntlClientProvider>
  );
}
