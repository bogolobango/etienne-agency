import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { render } from "../entry-prerender";
import { BASE_URL, getPageMeta } from "@shared/seoMeta";
import { getRouteMeta } from "@/content/insights/seo";
import { computeLeakage } from "@shared/leakage";

const SOURCE_UTILIZATION =
  "https://www.zenoti.com/thecheckin/the-2026-beauty-and-wellness-benchmark-report-medspa-edition";
const SOURCE_NOSHOW =
  "https://cdn.sanity.io/files/10yku790/production/50fdebad6656fc2eeb71ebcb4239916b03ed1906.pdf";
const SOURCE_REBOOKING =
  "https://zenoti.com/thecheckin/beauty-wellness-industry-statistics-2025";

const ROOT = path.resolve(__dirname, "../../..");

function prerenderRoutes(): string[] {
  const source = readFileSync(path.join(ROOT, "scripts/prerender.mjs"), "utf8");
  const match = source.match(/const routes = \[([\s\S]*?)\];/);
  expect(match, "prerender routes array").toBeTruthy();
  return [...match![1].matchAll(/"(\/[^"]*)"/g)].map((entry) => entry[1]);
}

function sitemapXml(): string {
  return readFileSync(path.join(ROOT, "client/public/sitemap.xml"), "utf8");
}

describe("calculator publish routes", () => {
  it("prerenders /calculator and leaves /sample-audit unpublished", () => {
    const routes = prerenderRoutes();
    expect(routes).toContain("/calculator");
    expect(routes).not.toContain("/sample-audit");
  });

  it("lists /calculator in the sitemap and omits /sample-audit", () => {
    const xml = sitemapXml();
    expect(xml).toContain("<loc>https://www.etienneagency.com/calculator</loc>");
    expect(xml).not.toContain("https://www.etienneagency.com/sample-audit");
  });

  it("returns title, description, and canonical for /calculator", () => {
    const page = getPageMeta("/calculator");
    const route = getRouteMeta("/calculator");
    expect(page.title.length).toBeGreaterThan(0);
    expect(page.description.length).toBeGreaterThan(0);
    expect(route.title).toBe(page.title);
    expect(route.description).toBe(page.description);
    const canonicalPath = route.canonicalPath ?? "/calculator";
    expect(`${BASE_URL}${canonicalPath}`).toBe("https://www.etienneagency.com/calculator");
  });

  it("keeps the homepage free of a /sample-audit link", () => {
    const home = render("/");
    expect(home).not.toContain("/sample-audit");
    expect(home).not.toContain("See what a Leakage Map looks like");
  });

  it("starts calculator inputs empty with no numeric default", () => {
    const html = render("/calculator");
    for (const id of ["locations", "appts", "ticket", "noshow-pct", "util-pct", "rebook-pct"]) {
      const input = html.match(new RegExp(`<input[^>]*id="${id}"[^>]*>`));
      expect(input, id).toBeTruthy();
      expect(input![0], id).toMatch(/value=""/);
      expect(input![0], id).not.toMatch(/value="[0-9]/);
    }
    expect(html).not.toContain('id="results"');
    const source = readFileSync(path.join(ROOT, "client/src/pages/Calculator.tsx"), "utf8");
    expect(source).not.toContain("useState<number>(3)");
    expect(source).not.toContain("useState<number>(250)");
    expect(source).not.toContain("useState<number>(216)");
    expect(source).not.toContain("useState<number>(BENCHMARKS.noShow.median)");
    expect(source).not.toContain("useState<number>(BENCHMARKS.utilization.median)");
    expect(source).not.toContain("useState<number>(BENCHMARKS.rebooking.median)");
    expect(source).not.toContain("Default $216");
  });

  it("drops Marchex from calculator and leakage output", () => {
    const calculator = readFileSync(path.join(ROOT, "client/src/pages/Calculator.tsx"), "utf8");
    const leakage = readFileSync(path.join(ROOT, "shared/leakage.ts"), "utf8");
    const html = render("/calculator");
    const notes = computeLeakage({
      locations: 3,
      monthlyApptsPerLocation: 250,
      avgTicket: 216,
      noShowPct: 4,
      utilizationPct: 38,
      rebookPct: 40,
    }).notes.join(" ");
    expect(calculator).not.toContain("Marchex");
    expect(leakage).not.toContain("Marchex");
    expect(html).not.toContain("Marchex");
    expect(notes).not.toContain("Marchex");
    expect(getPageMeta("/calculator").description).not.toContain("Marchex");
  });

  it("does not apply median to the 4% or 40% figures", () => {
    const calculator = readFileSync(path.join(ROOT, "client/src/pages/Calculator.tsx"), "utf8");
    const leakage = readFileSync(path.join(ROOT, "shared/leakage.ts"), "utf8");
    const html = render("/calculator");
    const description = getPageMeta("/calculator").description;
    const notes = computeLeakage({
      locations: 3,
      monthlyApptsPerLocation: 250,
      avgTicket: 216,
      noShowPct: 4,
      utilizationPct: 38,
      rebookPct: 40,
    }).notes;
    const notesText = notes.join(" ");
    for (const text of [calculator, leakage, html, description, notesText]) {
      expect(text).not.toMatch(/4%\s+Zenoti 2025 median/);
      expect(text).not.toMatch(/Zenoti 2025 median:\s*4%/);
      expect(text).not.toMatch(/40%\s+Zenoti 2024 median/);
      expect(text).not.toMatch(/Zenoti 2024 median:\s*40%/);
      expect(text).not.toContain("Zenoti 2024 median");
    }
    expect(description).toContain("Zenoti 2025 medspa no-show rate");
    expect(description).toContain("Zenoti 2024 average medspa");
    expect(html).toContain("Zenoti 2025 medspa no-show rate: 4%");
    expect(html).toContain("Zenoti 2024 average medspa: 40%");
    expect(html).toContain("Zenoti 2025 median: 38%");
    expect(notesText).toContain("Zenoti 2025 medspa no-show rate");
    expect(notesText).toContain("Zenoti 2024 average medspa");
    for (const note of notes) {
      expect(note).not.toMatch(/4%[^\n]*median/);
      expect(note).not.toMatch(/40%[^\n]*median/);
    }
  });

  it("shows the three cited source URLs on the calculator page", () => {
    const html = render("/calculator");
    const calculator = readFileSync(path.join(ROOT, "client/src/pages/Calculator.tsx"), "utf8");
    for (const url of [SOURCE_UTILIZATION, SOURCE_NOSHOW, SOURCE_REBOOKING]) {
      expect(html).toContain(url);
      expect(calculator).toContain(url);
    }
    expect(html).toContain("Zenoti 2026 medspa benchmark report");
  });

  it("tracks calculator submit with the event name only", () => {
    const calculator = readFileSync(path.join(ROOT, "client/src/pages/Calculator.tsx"), "utf8");
    const handleCalculate = calculator.match(/function handleCalculate\(\) \{[\s\S]*?\n  \}/);
    expect(handleCalculate, "handleCalculate").toBeTruthy();
    expect(handleCalculate![0]).toContain('trackEvent("form_submit")');
    expect(handleCalculate![0]).not.toContain("trackFormSubmit");
    expect(handleCalculate![0]).not.toMatch(
      /locations|monthly_appointments|avg_ticket|no_show_pct|utilization_pct|rebook_pct|total_monthly_gap|demand_loss_source/
    );
    expect(calculator).not.toContain("trackFormSubmit");
  });
});
