import { pageMetadata, type LocaleParams } from "@/lib/seo";
import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { FeaturedTarot } from "@/components/cards/featured-tarot";
import { CardGrid } from "@/components/cards/card-grid";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Cards" });
  return pageMetadata(locale, "/cards", t("metaTitle"), t("metaDescription"));
}

export default async function CardsHubPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations("Cards");

  return (
    <div className="flex flex-1 flex-col items-center px-4 py-8 sm:px-8 sm:py-12">
      <header className="mb-10 w-full max-w-3xl space-y-3 text-center">
        <h1 className="font-display text-3xl font-bold">{t("hubTitle")}</h1>
        <p className="text-sm text-muted-foreground">{t("hubIntro")}</p>
      </header>
      <div className="mb-10 w-full max-w-3xl"><FeaturedTarot inLibrary /></div>
      <CardGrid locale={locale as Locale} />
    </div>
  );
}
