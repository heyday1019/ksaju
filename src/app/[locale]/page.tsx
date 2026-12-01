"use client";

import Link from "next/link";
import { useState, useEffect, useSyncExternalStore } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { FeaturedTarot } from "@/components/cards/featured-tarot";
import { BirthForm } from "@/components/kst/birth-form";
import { SajuResult } from "@/components/saju/saju-result";
import { ReturningUserBanner } from "@/components/home/returning-user-banner";
import { convertToKST } from "@/lib/kst-converter";
import { calcUserSaju, calcCurrentLuck } from "@/app/actions/saju";
import { saveUserSaju, loadUserSaju } from "@/lib/saju-storage";
import {
  getOrCreateUID,
  saveBirthData,
  loadBirthData,
  saveUserProfile,
} from "@/lib/user-identity";
import { track } from "@/lib/analytics";
import type { BirthData, KSTResult } from "@/lib/kst-types";
import type { UserSaju, CurrentLuck } from "@/lib/saju-types";

const subscribeTz = () => () => {};
const getTzSnapshot = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const getTzServerSnapshot = () => undefined;

type View = "form" | "welcome" | "result";

export default function Home() {
  const t = useTranslations("Home");
  const explore = useTranslations("FeaturedTarot");
  const locale = useLocale();
  const [view, setView] = useState<View>("form");
  const [userSaju, setUserSaju] = useState<UserSaju | null>(null);
  const [kst, setKst] = useState<KSTResult | null>(null);
  const [currentLuck, setCurrentLuck] = useState<CurrentLuck | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const defaultTz = useSyncExternalStore(subscribeTz, getTzSnapshot, getTzServerSnapshot);

  // 재방문 감지: localStorage에 UserSaju + BirthData 있으면 welcome 뷰로
  useEffect(() => {
    const timer = window.setTimeout(() => {
      const cached = loadUserSaju();
      const birth = loadBirthData();
      if (cached && birth) {
        setUserSaju(cached);
        setView("welcome");
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const handleContinue = async () => {
    const birth = loadBirthData();
    const cached = loadUserSaju();
    if (!birth || !cached) { setView("form"); return; }
    setSubmitting(true);
    try {
      const [kstResult, luck] = await Promise.all([
        Promise.resolve(convertToKST(birth)),
        calcCurrentLuck(),
      ]);
      setKst(kstResult);
      setCurrentLuck(luck);
      setView("result");
    } catch (err) {
      console.error("Continue failed:", err);
      setView("form");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    try {
      localStorage.removeItem("ksaju:userSaju:v1");
      localStorage.removeItem("ksaju:birthData:v1");
    } catch { /* best-effort */ }
    setUserSaju(null);
    setKst(null);
    setCurrentLuck(null);
    setView("form");
  };

  const handleSubmit = async (data: BirthData) => {
    setErrorMessage(null);
    setSubmitting(true);
    try {
      const kstResult = convertToKST(data);
      const [saju, luck] = await Promise.all([
        calcUserSaju(data),
        calcCurrentLuck(),
      ]);
      setKst(kstResult);
      setUserSaju(saju);
      setCurrentLuck(luck);
      saveUserSaju(saju);
      saveBirthData(data);
      // fire-and-forget: Supabase 프로필 저장
      const uid = getOrCreateUID();
      void saveUserProfile(uid, data, saju.dayMaster);
      setView("result");
      track("birth_submitted", { has_time: data.hour !== undefined });
    } catch (err) {
      console.error("Saju calculation failed:", err);
      setErrorMessage(
        "Couldn't read this birth date. Please double-check your info and try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const showWelcome = view === "welcome" && !!userSaju;
  const showResult = view === "result" && !!userSaju && !!kst && !!currentLuck;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-12 pt-4 sm:px-6 sm:pt-7">
      <section aria-labelledby="home-title" className="relative mb-5 overflow-hidden rounded-3xl border border-accent/35 bg-card/80 px-5 py-5 text-center shadow-sm sm:mb-6 sm:px-7 sm:py-7">
        <div className="changsal-band pointer-events-none absolute inset-x-0 top-0 opacity-40" aria-hidden="true" />
        <h1 id="home-title" className="relative inline-flex flex-wrap items-baseline justify-center gap-x-3 font-display text-5xl font-bold tracking-tight sm:text-6xl">
          KSaju <span lang="ko" className="hanja text-2xl font-bold tracking-[0.12em] text-primary sm:text-3xl">사주</span>
        </h1>
        <p className="mt-2 font-serif text-base italic text-foreground sm:text-lg">{t("tagline")}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1">
          <a href="#my-saju" className="inline-flex min-h-11 items-center rounded-md text-sm font-bold text-foreground underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">{explore("trySaju")} <span className="ml-1" aria-hidden="true">↓</span></a>
          {locale === "en" && <Link href="/2027-report" className="inline-flex min-h-11 items-center rounded-xl border border-accent/50 bg-secondary/80 px-3 text-sm font-bold text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring">2027 Saju Report · Free preview <span className="ml-2" aria-hidden="true">→</span></Link>}
        </div>
      </section>
      <div className="grid items-start gap-5 lg:grid-cols-2 lg:gap-6">
        <FeaturedTarot />
        <Card id="my-saju" className="relative scroll-mt-4 overflow-hidden border-border py-6 text-center">
          <div
            className="changsal-band absolute top-0 left-0 right-0 h-[18px] z-10"
            style={{ backgroundSize: "40px 18px" }}
          />

          {showResult ? (
            <CardContent className="pt-8 pb-2 text-left">
              <SajuResult
                userSaju={userSaju}
                kst={kst}
                currentLuck={currentLuck}
                onEdit={handleReset}
              />
            </CardContent>
          ) : showWelcome ? (
            <CardContent className="pt-8 pb-2">
              <ReturningUserBanner
                dayMaster={userSaju.dayMaster}
                onContinue={handleContinue}
                onReset={handleReset}
              />
            </CardContent>
          ) : (
            <>
              <CardHeader>
                <CardTitle className="text-2xl">{t("cardTitle")}</CardTitle>
                <CardDescription>
                  {t("cardSubtitle")}
                </CardDescription>
              </CardHeader>
              <p className="px-6 -mt-2 mb-1 text-sm text-foreground/70 leading-snug">
                {t("formHook")}
              </p>
              <CardContent className="space-y-4">
                {errorMessage && (
                  <div
                    role="alert"
                    className="rounded-md border border-destructive bg-destructive/10 px-3 py-2 text-left text-sm text-destructive"
                  >
                    {errorMessage}
                  </div>
                )}
                <BirthForm
                  onSubmit={handleSubmit}
                  defaultTimezone={defaultTz}
                  submitting={submitting}
                />
              </CardContent>
            </>
          )}

          <div
            className="changsal-band absolute bottom-0 left-0 right-0 h-[18px] z-10"
            style={{ backgroundSize: "40px 18px" }}
          />
        </Card>
      </div>

      <div className="mx-auto mt-8 w-full max-w-2xl space-y-3 border-t border-border/40 pt-6 text-center">
          <h2 className="font-display text-xl font-semibold">Enjoying KSaju? ☕</h2>
          <p className="text-sm text-muted-foreground">
            It&apos;s free — and your support keeps it growing.
          </p>
          <a
            href="https://ko-fi.com/ksaju"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl px-6 py-3 font-semibold text-white transition-opacity hover:opacity-90 active:opacity-80"
            style={{ backgroundColor: "#FF5E5B" }}
          >
            ☕ Buy me a coffee
          </a>
          <p className="text-xs text-muted-foreground/70">
            Built solo with love from Seoul 🌾
          </p>
      </div>
    </div>
  );
}
