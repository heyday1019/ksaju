// @vitest-environment happy-dom
import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

// usePathname을 가변값으로 모킹 (vi.hoisted로 호이스팅 안전)
const nav = vi.hoisted(() => ({ pathname: "/" }));
vi.mock("next/navigation", () => ({ usePathname: () => nav.pathname }));
// next-themes 모킹 — ThemeToggle이 provider/matchMedia 없이 결정적으로 렌더되도록
vi.mock("next-themes", () => ({
  useTheme: () => ({ resolvedTheme: "light", setTheme: vi.fn() }),
}));
// LocaleSwitcher 의존성 모킹 (정적 import로 인해 필요)
vi.mock("next-intl", () => ({ useLocale: () => "en" }));
vi.mock("@/i18n/navigation", () => ({
  useRouter: () => ({ replace: vi.fn() }),
  usePathname: () => "/",
  getPathname: ({ locale, href }: { locale: string; href: string }) => locale === "en" ? href : `/${locale}${href === "/" ? "" : href}`,
}));

import { SiteHeader } from "./site-header";

describe("SiteHeader", () => {
  it("로고와 네비 링크를 올바른 href로 렌더한다", () => {
    nav.pathname = "/";
    render(<SiteHeader />);
    expect(screen.getByRole("link", { name: /My Saju/ })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: /Compatibility/ })).toHaveAttribute("href", "/inyeon");
    expect(screen.getByRole("link", { name: /Tarot/ })).toHaveAttribute("href", "/tarot");
  });

  it("현재 경로(/inyeon) 링크에 aria-current='page'를 표시한다", () => {
    nav.pathname = "/inyeon";
    render(<SiteHeader />);
    expect(screen.getByRole("link", { name: /Compatibility/ })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: /My Saju/ })).not.toHaveAttribute("aria-current");
  });

  it("한국어 카드 상세에서도 언어를 유지하고 카드 해설을 활성화한다", () => {
    nav.pathname = "/ko/cards/the-fool";
    render(<SiteHeader locale="ko" />);
    expect(screen.getByRole("link", { name: "Card guides" })).toHaveAttribute("href", "/ko/cards");
    expect(screen.getByRole("link", { name: "Card guides" })).toHaveAttribute("aria-current", "location");
    expect(screen.getByRole("link", { name: "Tarot" })).toHaveAttribute("href", "/ko/tarot");
    expect(screen.getByRole("link", { name: "Compatibility" })).toHaveAttribute("href", "/ko/inyeon");
  });

  it("홈(/) 경로에서는 My Saju가 활성이다", () => {
    nav.pathname = "/";
    render(<SiteHeader />);
    expect(screen.getByRole("link", { name: /My Saju/ })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: /Compatibility/ })).not.toHaveAttribute("aria-current");
  });

  it("labels prop으로 커스텀 네비 텍스트 렌더", () => {
    render(
      <SiteHeader labels={{ mySaju: "私の四柱", inyeon: "縁", tarot: "タロット", cardGuides: "カード解説", language: "言語", navigation: "メニュー" }} />
    );
    expect(screen.getByText("私の四柱")).toBeInTheDocument();
    expect(screen.getByText("縁")).toBeInTheDocument();
  });

  it("labels prop 미전달 시 EN 기본값 사용", () => {
    render(<SiteHeader />);
    expect(screen.getByText("My Saju")).toBeInTheDocument();
    expect(screen.getByText("Compatibility")).toBeInTheDocument();
  });
});
