import { getTranslations } from "next-intl/server";
import { pageMetadata, type LocaleParams } from "@/lib/seo";
import { TarotView } from "@/components/tarot/tarot-view";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Tarot" });
  return pageMetadata(locale, "/tarot", t("metaTitle"), t("metaDescription"));
}

export default function TarotPage() {
  return <TarotView />;
}
