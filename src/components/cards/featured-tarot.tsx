import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export const FEATURED_TAROT = [
  { slug: "the-fool", image: "major-00-fool.webp", label: "fool" },
  { slug: "the-hierophant", image: "major-05-hierophant.webp", label: "hierophant" },
  { slug: "wheel-of-fortune", image: "major-10-wheel.webp", label: "wheel" },
] as const;

export function FeaturedTarot({ inLibrary = false }: { inLibrary?: boolean }) {
  const t = useTranslations("FeaturedTarot");
  return (
    <section aria-labelledby="korean-tarot" className="w-full rounded-3xl border border-accent/40 bg-card px-4 py-5 text-left shadow-sm sm:px-6 sm:py-6">
      <div className="space-y-2">
        <p className="text-xs font-bold tracking-wider text-primary">{t("eyebrow")}</p>
        <h2 id="korean-tarot" className="font-display text-balance text-xl font-bold tracking-tight sm:text-2xl">{t("heading")}</h2>
        <p className="text-pretty text-sm leading-relaxed text-muted-foreground">{t("intro")}</p>
      </div>
      <ul className={`mt-4 grid gap-2 ${inLibrary ? "sm:grid-cols-3" : ""}`}>
        {FEATURED_TAROT.map(({ slug, image, label }) => (
          <li key={slug} className="min-w-0">
            <Link href={`/cards/${slug}`} className="group flex h-full items-center gap-3 rounded-xl border border-border bg-secondary/45 p-2.5 transition-colors hover:border-primary/60 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
              <Image src={`/tarot-webp/${image}`} alt="" width={848} height={1264} sizes="52px" className="h-auto w-[52px] shrink-0 rounded-md" />
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold leading-snug group-hover:underline">{t(`${label}.title`)}</span>
                <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">{t(`${label}.description`)}</span>
              </span>
              <span aria-hidden="true" className="shrink-0 text-primary">›</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-semibold">
        {inLibrary ? (
          <a href="#all-card-guides" className="inline-flex min-h-11 items-center gap-1 rounded-md text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">{t("all")} <span aria-hidden="true">↓</span></a>
        ) : (
          <Link href="/cards" className="inline-flex min-h-11 items-center rounded-xl bg-foreground px-3 text-background transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">{t("all")} <span aria-hidden="true" className="ml-2">→</span></Link>
        )}
        <Link href="/tarot" className="inline-flex min-h-11 items-center rounded-md text-primary underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-ring">{t("reading")}</Link>
      </div>
    </section>
  );
}
