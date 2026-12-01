"use client";

import { useLocale } from "next-intl";
import { useRouter, usePathname } from "@/i18n/navigation";
import { HugeiconsIcon } from "@hugeicons/react";
import { GlobeIcon } from "@hugeicons/core-free-icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const LOCALES = [
  { code: "en", label: "EN · English" },
  { code: "ja", label: "JA · 日本語" },
  { code: "ko", label: "KO · 한국어" },
  { code: "zh-TW", label: "ZH · 繁中" },
] as const;

export function LocaleSwitcher({ label = "Language" }: { label?: string }) {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const currentCode = LOCALES.find(({ code }) => code === locale)?.label.split(" · ")[0];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-border bg-card/90 px-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          aria-label={currentCode ? `${label}: ${currentCode}` : label}
        >
          <HugeiconsIcon icon={GlobeIcon} className="h-4 w-4" aria-hidden="true" />
          <span>{label}</span>
          {currentCode && <span className="rounded bg-secondary px-1.5 py-0.5 text-xs" aria-hidden="true">{currentCode}</span>}
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        {LOCALES.map(({ code, label }) => (
          <DropdownMenuItem
            key={code}
            onSelect={() => { if (locale !== code) router.replace(pathname, { locale: code }); }}
          >
            <span
              className={
                locale === code
                  ? "font-semibold text-primary"
                  : "text-muted-foreground"
              }
            >
              {label}
            </span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
