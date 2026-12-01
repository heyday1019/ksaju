import { calculateSaju } from "@fullstackfamily/manseryeok";
import { describe, expect, it, vi } from "vitest";
import { birthToSaju } from "../saju";
import { calculateChart, REPORT_MONTH_PILLARS, REPORT_YEAR_PILLAR, sampleBirth } from "./chart";
import { paidLibrary } from "./paid-library";

const freeNames = ["January", "February", "March"];
const paidNames = ["April", "May", "June", "July", "August", "September", "October", "November", "December"];

function atSeoul(date: string, time = "") {
  return calculateChart({ date, time, timezone: "Asia/Seoul" });
}

describe("2027 web report chart", () => {
  it("matches Toss's KST midmonth solar-term anchors, including January before Ipchun", () => {
    const anchors = Array.from({ length: 12 }, (_, i) => calculateSaju(2027, i + 1, 15, 12, 0));
    expect(anchors.map((anchor) => anchor.monthPillarHanja)).toEqual(REPORT_MONTH_PILLARS);
    expect(anchors[0].yearPillarHanja).toBe("丙午");
    expect(anchors[1].yearPillarHanja).toBe(REPORT_YEAR_PILLAR);
  });

  it("returns the three free months and nine paid selectors in order, without network access", () => {
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("Charts must not use the network"));
    try {
      const chart = calculateChart(sampleBirth);
      expect(chart).toMatchObject({ dayMaster: "癸", dayMasterName: "Yin Water", yearPillar: "丁未", timeKnown: true });
      expect(chart.freeMonths.map(({ month }) => month)).toEqual(freeNames);
      expect(chart.paidMonths.map(({ month }) => month)).toEqual(paidNames);
      expect(chart.paidMonths[0]).toMatchObject({ month: "April", themeKey: "04-sanggwan" });
      expect(Object.keys(chart.paidMonths[0]).sort()).toEqual(["branchNote", "month", "themeKey"]);
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      fetchSpy.mockRestore();
    }
  });

  it.each([
    ["1900-01-01", "甲", "Yang Wood"],
    ["2000-02-29", "丁", "Yin Fire"],
    ["2050-12-31", "乙", "Yin Wood"],
  ])("supports %s when the resulting KST date is in range", (date, dayMaster, dayMasterName) => {
    expect(atSeoul(date)).toMatchObject({ dayMaster, dayMasterName, timeKnown: false });
  });

  it("uses the same KST rollover and daylight saving offset as the existing web chart", () => {
    const date = "1990-05-20";
    const inCalifornia = calculateChart({ date, time: "09:00", timezone: "America/Los_Angeles" });
    const beforeRollover = atSeoul(date, "09:00");
    expect(inCalifornia).toEqual(atSeoul("1990-05-21", "01:00"));
    expect(inCalifornia.dayMaster).toBe(birthToSaju({ year: 1990, month: 5, day: 20, hour: 9, minute: 0, timezone: "America/Los_Angeles" }).dayMaster);
    expect(inCalifornia.dayMaster).not.toBe(beforeRollover.dayMaster);
  });

  it("uses local noon to find the KST date without marking an unknown birth time as known", () => {
    const date = "1990-05-20";
    const timezone = "America/Los_Angeles";
    const noTime = calculateChart({ date, time: "", timezone });
    expect(birthToSaju({ year: 1990, month: 5, day: 20, timezone }).pillars.hour).toBeNull();
    expect(noTime).toEqual(atSeoul("1990-05-21"));
    expect(noTime.timeKnown).toBe(false);
    expect(calculateChart({ date, time: "12:00", timezone })).toEqual({ ...noTime, timeKnown: true });
  });

  it("interprets hidden branch stems, branch pairs, and stem combinations like Toss", () => {
    const { paidMonths } = calculateChart(sampleBirth);
    // Rat's main hidden stem is yin water, not the Rat branch's yang polarity.
    expect(paidMonths.find(({ month }) => month === "December")?.branchNote).toContain("self-direction");
    expect(paidMonths.find(({ month }) => month === "August")?.branchNote).toContain("stem pairing: combination");
    expect(paidMonths.find(({ month }) => month === "September")?.branchNote).toContain("branch pairing: contrast");
    expect(paidMonths.find(({ month }) => month === "October")?.branchNote).toContain("branch pairing: harmony");
  });

  it("personalizes yearly, free, and paid readings across all ten Day Masters", () => {
    const charts = Array.from({ length: 10 }, (_, i) => atSeoul(`1994-05-${String(i + 10)}`));
    const keys = charts.flatMap(({ paidMonths }) => paidMonths.map(({ themeKey }) => themeKey));
    expect(new Set(charts.map(({ dayMaster }) => dayMaster)).size).toBe(10);
    expect(new Set(charts.map(({ yearTheme }) => yearTheme)).size).toBe(10);
    expect(new Set(charts.map(({ freeMonths }) => freeMonths[0].title)).size).toBe(10);
    expect(new Set(keys)).toEqual(new Set(Object.keys(paidLibrary)));
    expect(new Set(keys.map((key) => paidLibrary[key].title)).size).toBe(90);
    expect(new Set(keys.map((key) => paidLibrary[key].body)).size).toBe(90);
    expect(new Set(keys.map((key) => paidLibrary[key].practice)).size).toBe(90);
    expect(keys.every((key) => paidLibrary[key].watchFor.length > 0)).toBe(true);
  });

  it.each([
    { ...sampleBirth, date: "1901-02-29" },
    { ...sampleBirth, date: "1899-12-31" },
    { ...sampleBirth, date: "2051-01-01" },
    { ...sampleBirth, date: "2050-12-31", time: "23:00", timezone: "America/Los_Angeles" },
    { ...sampleBirth, time: "24:00" },
    { ...sampleBirth, timezone: "Not/A_Zone" },
  ])("rejects invalid or out-of-range birth input ($date $time $timezone)", (input) => {
    expect(() => calculateChart(input)).toThrow(RangeError);
  });
});
