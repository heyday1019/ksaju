"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getPathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LocaleSwitcher } from "./locale-switcher";

export type HeaderLabels = { mySaju: string; inyeon: string; tarot: string; cardGuides: string; language: string; navigation: string };

const DEFAULTS: HeaderLabels = { mySaju: "My Saju", inyeon: "Compatibility", tarot: "Tarot", cardGuides: "Card guides", language: "Language", navigation: "Main" };

export function SiteHeader({ labels = DEFAULTS, showLocaleSwitcher = false, locale = "en" }: {
  labels?: HeaderLabels;
  showLocaleSwitcher?: boolean;
  locale?: Locale;
}) {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);
  if (routing.locales.some((code) => code === segments[0])) segments.shift();
  const currentSection = segments[0] ?? "";
  const nav = [
    { path: "", label: labels.mySaju },
    { path: "tarot", label: labels.tarot },
    { path: "inyeon", label: labels.inyeon },
    { path: "cards", label: labels.cardGuides },
  ] as const;

  return (
    <header className="relative z-20 mx-auto grid w-full max-w-6xl grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2 px-4 pb-3 pt-9 sm:px-6 md:grid-cols-[auto_1fr_auto]">
      <Link href={getPathname({ locale, href: "/" })} className="inline-flex min-h-11 w-fit items-baseline gap-1.5 rounded-md pt-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">
        <span className="font-display text-2xl font-bold tracking-tight text-foreground">KSaju</span>
        <span lang="ko" className="hanja text-sm font-bold text-primary">사주</span>
      </Link>
      <div className="col-start-2 row-start-1 flex items-center justify-self-end gap-2 md:col-start-3">
        {showLocaleSwitcher && <LocaleSwitcher label={labels.language} />}
        <ThemeToggle />
      </div>
      <nav aria-label={labels.navigation} className="col-span-2 row-start-2 grid w-full grid-cols-4 gap-1 rounded-2xl border border-border bg-card/80 p-1 shadow-sm md:col-span-1 md:col-start-2 md:row-start-1 md:flex md:w-fit md:justify-self-center">
        {nav.map(({ path, label }) => {
          const active = currentSection === path;
          return (
            <Link
              key={path}
              href={getPathname({ locale, href: path ? `/${path}` : "/" })}
              aria-current={active ? (segments.length > 1 ? "location" : "page") : undefined}
              className={`flex min-h-11 items-center justify-center rounded-xl px-1.5 py-2 text-center text-[0.8125rem] font-semibold leading-tight transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring md:px-3 md:text-sm ${
                active ? "bg-foreground text-background" : "text-foreground hover:bg-secondary"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
