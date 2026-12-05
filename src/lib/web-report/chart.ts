import { calculateSaju } from "@fullstackfamily/manseryeok";
import { convertToKST } from "../kst-converter";
import type { BirthData } from "../kst-types";
import {
  BRANCH_INDEX,
  EARTHLY_BRANCHES,
  HEAVENLY_STEMS,
  STEM_COMBO,
  STEM_INDEX,
  WUXING_CONTROL,
  WUXING_PRODUCE,
} from "../saju-data";
import type { EarthlyBranch, HeavenlyStem, SipSin } from "../saju-types";
import { freeMonthContent, themeLanguage, yearContent } from "./free-content";

export type ChartBirth = { date: string; time: string; timezone: string };

export type Chart2027 = {
  dayMaster: string;
  dayMasterName: string;
  yearTheme: string;
  yearPillar: string;
  freeMonths: { month: string; title: string; body: string; practice: string }[];
  paidMonths: { month: string; themeKey: string; branchNote: string }[];
  timeKnown: boolean;
};

export const sampleBirth: ChartBirth = {
  date: "1994-05-17",
  time: "10:30",
  timezone: "Asia/Seoul",
};

// Toss 2027 report anchors. The year pillar is the one after Ipchun (Feb 4).
// Each month uses its 15th in Korea; the exact pillar changes at a solar term,
// not the first of a Gregorian month. January still belongs to the 丙午 year.
export const REPORT_YEAR_PILLAR = "丁未";
export const REPORT_MONTH_PILLARS = [
  "辛丑", "壬寅", "癸卯", "甲辰", "乙巳", "丙午",
  "丁未", "戊申", "己酉", "庚戌", "辛亥", "壬子",
] as const;

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

const HARMONIES = [
  ["子", "丑"], ["寅", "亥"], ["卯", "戌"], ["辰", "酉"], ["巳", "申"], ["午", "未"],
] as const;
const CLASHES = [
  ["子", "午"], ["丑", "未"], ["寅", "申"], ["卯", "酉"], ["辰", "戌"], ["巳", "亥"],
] as const;

function isPair(a: string, b: string, pairs: readonly (readonly [string, string])[]) {
  return pairs.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
}

// Same ten-relationship rules as Toss. A branch is represented by its main
// hidden stem (which can have a different polarity from the branch itself).
function sipSinOf(dayMaster: HeavenlyStem, other: HeavenlyStem): SipSin {
  const dm = HEAVENLY_STEMS[STEM_INDEX[dayMaster]];
  const target = HEAVENLY_STEMS[STEM_INDEX[other]];
  const samePolarity = dm.yinYang === target.yinYang;
  const a = dm.element;
  const b = target.element;
  if (a === b) return samePolarity ? "bigyeon" : "geopjae";
  if (WUXING_PRODUCE[a] === b) return samePolarity ? "sikshin" : "sanggwan";
  if (WUXING_CONTROL[a] === b) return samePolarity ? "pyeonjae" : "jeongjae";
  if (WUXING_CONTROL[b] === a) return samePolarity ? "pyeongwan" : "jeonggwan";
  return samePolarity ? "pyeonin" : "jeongin";
}

function pillarThemes(dayMaster: HeavenlyStem, pillar: string) {
  const stem = pillar[0] as HeavenlyStem;
  const branch = pillar[1] as EarthlyBranch;
  const hiddenStem = EARTHLY_BRANCHES[BRANCH_INDEX[branch]].primaryHiddenStem;
  return { stem, branch, stemTheme: sipSinOf(dayMaster, stem), branchTheme: sipSinOf(dayMaster, hiddenStem) };
}

function branchNote(dayMaster: HeavenlyStem, dayBranch: EarthlyBranch, pillar: ReturnType<typeof pillarThemes>) {
  const notes = [`Branch focus: ${themeLanguage[pillar.branchTheme].focus}.`];
  if (isPair(dayBranch, pillar.branch, HARMONIES)) notes.push("Traditional branch pairing: harmony.");
  if (isPair(dayBranch, pillar.branch, CLASHES)) notes.push("Traditional branch pairing: contrast.");
  if (isPair(dayMaster, pillar.stem, STEM_COMBO)) notes.push("Traditional stem pairing: combination.");
  return notes.join(" ");
}

function parseBirth(input: ChartBirth): BirthData {
  const date = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.date.trim());
  if (!date) throw new RangeError("Enter a birth date in YYYY-MM-DD format.");
  const [, yyyy, mm, dd] = date;
  const year = Number(yyyy);
  const month = Number(mm);
  const day = Number(dd);
  if (year < 1900 || year > 2050) throw new RangeError("Birth years from 1900 to 2050 are supported.");
  const calendarDate = new Date(Date.UTC(year, month - 1, day));
  if (calendarDate.getUTCFullYear() !== year || calendarDate.getUTCMonth() + 1 !== month || calendarDate.getUTCDate() !== day) {
    throw new RangeError("Enter a valid calendar date.");
  }

  const rawTime = input.time.trim();
  const time = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(rawTime);
  if (rawTime && !time) throw new RangeError("Enter a birth time in HH:MM format, or leave it blank.");
  const timezone = input.timezone.trim();
  try {
    // date-fns-tz handles IANA names; explicitly reject raw +/- offsets.
    if (!timezone || /^[+-]/.test(timezone)) throw new RangeError();
    new Intl.DateTimeFormat("en", { timeZone: timezone });
  } catch {
    throw new RangeError("Choose a valid birth time zone.");
  }
  return { year, month, day, timezone, hour: time ? Number(time[1]) : undefined, minute: time ? Number(time[2]) : undefined };
}

/** Runs in the browser: the chart never sends birth details or chart data anywhere. */
export function calculateChart(input: ChartBirth): Chart2027 {
  const { kst } = convertToKST(parseBirth(input));
  if (kst.year < 1900 || kst.year > 2050) {
    throw new RangeError("The birth date in Korea must also fall between 1900 and 2050.");
  }
  // No time: the shared converter maps local noon to pick the KST date, but
  // leaves hour/minute unset, exactly like the existing web and Toss charts.
  const natal = calculateSaju(kst.year, kst.month, kst.day, kst.hour ?? undefined, kst.minute ?? undefined);
  const dayMaster = natal.dayPillarHanja[0] as HeavenlyStem;
  const dayBranch = natal.dayPillarHanja[1] as EarthlyBranch;
  const { yinYang, element } = HEAVENLY_STEMS[STEM_INDEX[dayMaster]];
  const name = (text: string) => text[0].toUpperCase() + text.slice(1);
  const year = pillarThemes(dayMaster, REPORT_YEAR_PILLAR);
  const freeMonths: Chart2027["freeMonths"] = [];
  const paidMonths: Chart2027["paidMonths"] = [];

  for (const [i, anchor] of REPORT_MONTH_PILLARS.entries()) {
    const month = MONTH_NAMES[i];
    const themes = pillarThemes(dayMaster, anchor);
    if (month === "January" || month === "February" || month === "March") {
      freeMonths.push({ month, ...freeMonthContent(month, themes.stemTheme, themes.branchTheme) });
    } else {
      paidMonths.push({
        month,
        themeKey: `${String(i + 1).padStart(2, "0")}-${themes.stemTheme}`,
        branchNote: branchNote(dayMaster, dayBranch, themes),
      });
    }
  }

  return {
    dayMaster,
    dayMasterName: `${name(yinYang)} ${name(element)}`,
    yearTheme: yearContent(year.stemTheme, year.branchTheme),
    yearPillar: REPORT_YEAR_PILLAR,
    freeMonths,
    paidMonths,
    timeKnown: kst.hour !== null,
  };
}
