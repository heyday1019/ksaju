import { getTranslations } from "next-intl/server";
import HomeView from "@/components/home/home-view";
import { pageMetadata, type LocaleParams } from "@/lib/seo";

export async function generateMetadata({ params }: LocaleParams) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Home" });
  return pageMetadata(locale, "/", t("metaTitle"), t("metaDescription"));
}

export default function HomePage() {
  return <HomeView />;
}
