import { pageMetadata, localeUrl, schemaJson, ORG_ID, SITE_ID, type LocaleParams } from "@/lib/seo";
import { getTranslations } from "next-intl/server";
import { Link as LocaleLink } from "@/i18n/navigation";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "About" });
  return pageMetadata(locale, "/about", t("metaTitle"), t("metaDescription"));
}

export default async function AboutPage({ params }: LocaleParams) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "About" });

  return (
    <div className="flex flex-1 flex-col items-center px-8 py-12">
      <article className="w-full max-w-2xl space-y-5 text-sm leading-relaxed text-foreground">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schemaJson({
          "@context": "https://schema.org", "@type": "AboutPage", url: localeUrl(locale, "/about"),
          inLanguage: locale, about: { "@id": ORG_ID }, isPartOf: { "@id": SITE_ID },
        }) }} />
        <h1 className="font-display text-3xl font-bold">{t("title")}</h1>
        <p>
          <strong>{t("tagline")}</strong> {t("intro")}
        </p>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-semibold">{t("sajuHeading")}</h2>
          <p>{t("sajuBody")}</p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-semibold">{t("canDoHeading")}</h2>
          <ul className="list-disc space-y-1 pl-5">
            <li>{t("canDoItem1")}</li>
            <li>{t("dailyItem")}</li>
            <li>
              {t("canDoItem2Before")}{" "}
              <LocaleLink href="/inyeon" className="text-primary underline-offset-2 hover:underline">
                Inyeon (인연)
              </LocaleLink>{" "}
              {t("canDoItem2After")}
            </li>
            <li>
              {t("tarotBefore")}{" "}
              <LocaleLink href="/tarot" className="text-primary underline-offset-2 hover:underline">
                Tarot
              </LocaleLink>{" "}
              {t("tarotAfter")}
            </li>
            <li>{t("canDoItem3")}</li>
          </ul>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-semibold">{t("notHeading")}</h2>
          <p>
            {t("notBody")}{" "}
            <span className="text-muted-foreground">{t("disclaimer")}</span>
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-semibold">{t("operatorHeading")}</h2>
          <p>{t("operatorBody")} <a className="text-primary underline" href="mailto:ksaju.me@gmail.com">ksaju.me@gmail.com</a></p>
        </section>

        <p>
          <LocaleLink href="/" className="text-primary underline-offset-2 hover:underline">
            {t("back")}
          </LocaleLink>
        </p>
      </article>
    </div>
  );
}
