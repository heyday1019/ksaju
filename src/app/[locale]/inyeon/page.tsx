import { getTranslations } from "next-intl/server";
import { pageMetadata, type LocaleParams } from "@/lib/seo";
import { InyeonView } from "@/components/inyeon/inyeon-view";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Inyeon" });
  return pageMetadata(locale, "/inyeon", t("metaTitle"), t("metaDescription"));
}

/** '인연' 라우트 — 얇은 server wrapper(metadata 유지) + client InyeonView. */
export default function InyeonPage() {
  return <InyeonView />;
}
