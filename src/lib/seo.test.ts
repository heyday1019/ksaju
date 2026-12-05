import { describe, expect, it } from "vitest";
import { pageMetadata, schemaJson } from "./seo";

describe("page metadata", () => {
  it("assigns each localized route its own canonical and social URL", () => {
    const seo = pageMetadata("ko", "/inyeon", "인연", "사주 궁합");
    expect(seo.alternates?.canonical).toBe("https://ksaju.me/ko/inyeon");
    expect(seo.openGraph?.url).toBe("https://ksaju.me/ko/inyeon");
    expect(seo.alternates?.languages?.["x-default"]).toBe("https://ksaju.me/inyeon");
    expect(seo.title).toBe("인연");
  });
  it("uses absolute brand-first home titles and no imaginary report translations", () => {
    expect(pageMetadata("ja", "/", "KSaju · 四柱推命", "紹介").title).toEqual({ absolute: "KSaju · 四柱推命" });
    expect(pageMetadata("en", "/2027-report", "Report", "Preview", false).alternates).toEqual({ canonical: "https://ksaju.me/2027-report" });
  });
  it("escapes script delimiters while retaining the data", () => {
    const input = { name: "</script><p>example" };
    expect(schemaJson(input)).not.toContain("<");
    expect(JSON.parse(schemaJson(input))).toEqual(input);
  });
});
