import { getTranslations } from "next-intl/server";
import { pageMetadata, type LocaleParams } from "@/lib/seo";
import { SpreadView } from "@/components/tarot/spread/spread-view";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "TarotSpread" });
  return pageMetadata(locale, "/tarot/spread", t("metaTitle"), t("metaDescription"));
}

export default function TarotSpreadPage() {
  return <SpreadView />;
}
