import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { render } from "../entry-prerender";
import { EMPTY_INPUTS, canCalculate, computeNoShow, formatDollars, roundDollars, roundRatePercent, toAnnual, toMonthly, type NoShowInputs } from "./NoShowCalculator";

const root = path.resolve(__dirname, "../../..");
const filled = (overrides: Partial<NoShowInputs> = {}): NoShowInputs => ({
  appointments: "100", no_shows: "10", avg_ticket: "50", late_cancels: "", fees_collected: "", period: "month", ...overrides,
});

describe("no-show calculator formulas", () => {
  it("computes rate, missed rate, gross, net floor, and fee share", () => {
    const base = computeNoShow(filled());
    expect(base?.no_show_rate).toBe(0.1);
    expect(roundRatePercent(base!.no_show_rate)).toBe(10);
    expect(base?.missed_rate).toBe(0.1);
    expect(base?.gross_missed_revenue).toBe(500);
    expect(base?.net_missed_revenue).toBe(500);
    const withLate = computeNoShow(filled({ late_cancels: "5" }));
    expect(withLate?.missed_total).toBe(15);
    expect(withLate?.missed_rate).toBe(0.15);
    expect(withLate?.gross_missed_revenue).toBe(750);
    const withFees = computeNoShow(filled({ fees_collected: "200" }));
    expect(withFees?.fee_recovery_share).toBe(0.4);
    expect(withFees?.net_missed_revenue).toBe(300);
    const floored = computeNoShow(filled({ fees_collected: "800" }));
    expect(floored?.net_missed_revenue).toBe(0);
  });

  it("caps fee_recovery_share at 100 percent", () => {
    const result = computeNoShow(filled({ fees_collected: "900" }));
    expect(result?.fee_recovery_share).toBe(1);
    expect(roundRatePercent(result!.fee_recovery_share!)).toBe(100);
  });

  it("converts monthly and annual figures for each period", () => {
    expect(toAnnual(1200, "week")).toBe(62400);
    expect(toMonthly(1200, "week")).toBe((1200 * 52) / 12);
    expect(toAnnual(1200, "month")).toBe(14400);
    expect(toMonthly(1200, "month")).toBe(1200);
    expect(toAnnual(1200, "quarter")).toBe(4800);
    expect(toMonthly(1200, "quarter")).toBe(400);
    expect(toAnnual(1200, "year")).toBe(1200);
    expect(toMonthly(1200, "year")).toBe(100);
    expect(roundDollars(toMonthly(1000, "week"))).toBe(4333);
    for (const period of ["week", "month", "quarter", "year"] as const) {
      const result = computeNoShow(filled({ period, avg_ticket: "120" }));
      expect(result?.gross_missed_revenue_annual).toBe(toAnnual(1200, period));
      expect(result?.gross_missed_revenue_monthly).toBe(toMonthly(1200, period));
    }
  });
});

describe("no-show calculator validation", () => {
  it("rejects no_shows greater than appointments", () => {
    expect(canCalculate(filled({ no_shows: "101" }))).toBe(false);
    expect(computeNoShow(filled({ no_shows: "101" }))).toBeNull();
  });
  it("rejects appointments less than no_shows plus late_cancels", () => {
    expect(canCalculate(filled({ no_shows: "10", late_cancels: "91" }))).toBe(false);
  });
  it("starts with empty inputs and no numeric defaults", () => {
    expect(EMPTY_INPUTS).toEqual({ appointments: "", no_shows: "", avg_ticket: "", late_cancels: "", fees_collected: "", period: "month" });
    expect(canCalculate(EMPTY_INPUTS)).toBe(false);
    const html = render("/tools/no-show-calculator");
    for (const id of ["appointments", "no_shows", "avg_ticket", "late_cancels", "fees_collected"]) {
      expect(html).toMatch(new RegExp(`id="${id}"[^>]*value=""`));
    }
    expect(html).not.toMatch(/placeholder="[^"]*\d/);
    expect(html).toContain("One month");
  });
});

describe("no-show calculator publishing and analytics", () => {
  it("lists the route in prerender routes and the sitemap", () => {
    expect(readFileSync(path.join(root, "scripts/prerender.mjs"), "utf8")).toContain('"/tools/no-show-calculator"');
    expect(readFileSync(path.join(root, "client/public/sitemap.xml"), "utf8")).toContain("https://www.etienneagency.com/tools/no-show-calculator");
  });
  it("tracks Calculate with an event name only and no entered values", () => {
    const source = readFileSync(path.join(root, "client/src/pages/NoShowCalculator.tsx"), "utf8");
    expect(source).toContain('trackEvent("no_show_calculator_calculate"');
    expect(source).not.toContain("trackFormSubmit");
    const call = source.match(/trackEvent\("no_show_calculator_calculate"[^)]*\)/);
    expect(call?.[0]).toBe('trackEvent("no_show_calculator_calculate" as AnalyticsEvent)');
    expect(call?.[0]).not.toMatch(/appointments|no_shows|avg_ticket|late_cancels|fees_collected/);
  });
  it("formats dollar amounts with thousands separators after rounding", () => {
    expect(formatDollars(12500)).toBe("12,500");
    expect(formatDollars(12500.4)).toBe("12,500");
    expect(formatDollars(12500.6)).toBe("12,501");
    expect(formatDollars(500)).toBe("500");
    const source = readFileSync(path.join(root, "client/src/pages/NoShowCalculator.tsx"), "utf8");
    expect(source).toContain('toLocaleString("en-US")');
    expect(source).toContain("formatDollars(result.gross_missed_revenue_monthly)");
    expect(source).toContain("formatDollars(result.gross_missed_revenue_annual)");
    expect(source).toContain("formatDollars(result.fees_collected)");
    expect(source).toContain("formatDollars(result.net_missed_revenue_annual)");
  });
  it("clears the shown result when any input or the period changes", () => {
    const source = readFileSync(path.join(root, "client/src/pages/NoShowCalculator.tsx"), "utf8");
    expect(source).toMatch(/const setField = \(key: keyof NoShowInputs, value: string\) => \{\s*setInputs\(\(prev\) => \(\{ \.\.\.prev, \[key\]: value \}\)\);\s*setResult\(null\);\s*\};/);
    expect(source).toContain('onChange={(e) => setField(id, e.target.value)}');
    expect(source).toContain('onChange={(e) => setField("period", e.target.value)}');
  });
});
