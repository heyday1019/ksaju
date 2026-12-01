import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FEATURED_TAROT } from "./featured-tarot-data";
import { cardBySlug, getGuide, publishedSlugs } from "@/lib/card-guides";
import { routing } from "@/i18n/routing";

describe("Featured tarot guides", () => {
  it("only highlights distinct cards with real art and a published guide in all four languages", () => {
    expect(new Set(FEATURED_TAROT.map(({ slug }) => slug)).size).toBe(3);
    const published = publishedSlugs();
    for (const { slug, image } of FEATURED_TAROT) {
      expect(published).toContain(slug);
      expect(`${cardBySlug(slug)?.filename.split(".")[0]}.webp`).toBe(image);
      expect(existsSync(`public/tarot-webp/${image}`)).toBe(true);
      for (const locale of routing.locales) expect(getGuide(locale, slug)).not.toBeNull();
    }
  });
});
