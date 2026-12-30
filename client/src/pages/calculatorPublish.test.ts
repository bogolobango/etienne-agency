import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { render } from "../entry-prerender";
import { BASE_URL, getPageMeta } from "@shared/seoMeta";
import { getRouteMeta } from "@/content/insights/seo";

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
});
