import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { render } from "../entry-prerender";
import { getPageMeta } from "@shared/seoMeta";

function section(html: string, id: string): string {
  const marker = `id="${id}"`;
  const start = html.indexOf(marker);
  expect(start, id).toBeGreaterThan(-1);
  const end = html.indexOf("</section>", start);
  expect(end, id).toBeGreaterThan(start);
  return html.slice(start, end);
}

describe("rebuilt homepage copy", () => {
  const home = render("/");

  it("uses the rebuilt hero and keeps the 2 to 4 anchor", () => {
    expect(home).toContain("Find the revenue your locations are leaking.");
    expect(home).toContain("Get it back in 90 days.");
    expect(home).toContain("Get my free Leakage Map");
    expect(home).toContain('href="#two-to-four"');
    expect(home).toContain("See the path for 2 to 4 locations.");
    expect(home).not.toContain("7x multiple");
    expect(home).not.toContain("Your group is worth 4x EBITDA today.");
  });

  it("uses sourced Zenoti problem cards and sourced exit multiples", () => {
    const problem = section(home, "problem-section");
    expect(problem).toContain("Cancellation rate");
    expect(problem).toContain("under 10%");
    expect(problem).toContain("Staff utilization");
    expect(problem).toContain("38%");
    expect(problem).toContain("80%");
    expect(problem).toContain("Rebooked within 24 hours");
    expect(problem).toContain("40%");
    expect(problem).toContain("69%");
    expect(problem).toContain("Zenoti Beauty and Wellness Benchmark Reports");
    expect(problem).not.toContain("Industry-average no-show rate");
    expect(problem).not.toContain("$40K/month");
    expect(problem).not.toContain("$425");

    const valuation = section(home, "valuation-section");
    expect(valuation).toContain("3.5 to 5x EBITDA");
    expect(valuation).toContain("6 to 6.5x");
    expect(valuation).toContain("7 to 12x");
    expect(valuation).not.toContain("10 to 14x");
    expect(valuation).toContain("not a promise of any sale price");
  });

  it("cites Zenoti years on the calculator defaults", () => {
    expect(home).toContain("no-show (Zenoti, 2025)");
    expect(home).toContain("staff utilization (Zenoti, 2025)");
    expect(home).toContain("rebooked within 24 hours (Zenoti, 2024)");
    expect(home).toContain("$216, the Zenoti 2025 median");
    expect(home).not.toContain("AmSpa, Zenoti, Mindbody");
    expect(home).not.toContain("(industry medians)");
  });

  it("states the 15% terms in the FAQ", () => {
    const faq = section(home, "faq");
    expect(faq).toContain("Why 15%?");
    expect(faq).toContain("you keep 85 cents of every recovered dollar");
    expect(faq).toContain("measured recovery is paid monthly");
    expect(faq).toContain("The 15% stops at day 90.");
    expect(faq).not.toContain("invoiced once");
    expect(faq).toContain("your number wins for that month");
    expect(faq).toContain("same month last year");
    expect(faq).toContain("price increases, unless they came from a fix in the queue");
    expect(faq).not.toContain("before any performance invoice");
    expect(faq).not.toContain("20% to 30%");
  });

  it("puts FAQ answers in the served HTML, not only in JSON-LD", () => {
    const faq = section(home, "faq");
    expect(faq).toContain("What is the Etienne Leakage Map?");
    expect(faq).toContain(
      "The Leakage Map is a free report that shows a multi-location medspa, spa, or salon group where it is losing revenue."
    );
    expect(faq).toContain("<details");
  });

  it("publishes the three-step offer in JSON-LD and leaves the 2 to 4 path out of the catalog", () => {
    const match = home.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    expect(match).toBeTruthy();
    const data = JSON.parse(match![1]);
    const catalog = data["@graph"].find((node: { "@type"?: string }) => node["@type"] === "OfferCatalog");
    const names = catalog.itemListElement.map((item: { name: string }) => item.name);
    expect(names).toEqual([
      "The 48-Hour Leakage Map",
      "The Exit Engine",
      "The Operator's Desk",
    ]);
    expect(JSON.stringify(catalog)).not.toContain("Process Map");
    expect(JSON.stringify(catalog)).not.toContain("starting at");

    const faq = data["@graph"].find((node: { "@type"?: string }) => node["@type"] === "FAQPage");
    expect(faq.mainEntity.length).toBeGreaterThanOrEqual(15);
    const twoToFour = faq.mainEntity.find(
      (q: { name: string }) => q.name === "I run 2 to 4 locations. Is there a path for us?"
    );
    expect(twoToFour.acceptedAnswer.text).not.toMatch(/\$\d/);
    expect(twoToFour.acceptedAnswer.text.toLowerCase()).not.toContain("starting at");
  });

  it("shows no price, range, or starting-at on the 2 to 4 path", () => {
    const block = section(home, "two-to-four");
    expect(block).toContain("Get my free Process Map");
    expect(block).toContain("Book a call with Jim");
    expect(block).not.toContain("$");
    expect(block.toLowerCase()).not.toContain("starting at");
    expect(block).not.toMatch(/\$\s?\d/);
    expect(block).not.toContain("—");
  });
});

describe("related page copy", () => {
  it("uses the proposed titles and descriptions", () => {
    expect(getPageMeta("/").title).toBe(
      "Revenue Recovery for Multi-Location Medspas | Free Leakage Map | Etienne"
    );
    expect(getPageMeta("/med-spas").title).toBe(
      "Multi-Location Med Spa Consulting That Recovers Lost Revenue | Etienne"
    );
    expect(getPageMeta("/industries").description).toContain("$7,500 plus 15% of measured recovery");
    expect(getPageMeta("/how-it-works").title).toContain("Operator's Desk");
    for (const path of ["/", "/med-spas", "/industries", "/how-it-works"]) {
      expect(getPageMeta(path).description.toLowerCase()).not.toContain("starting at");
    }
  });

  it("replaces the unverified How It Works recovery range with the Zenoti scale callout", () => {
    const html = render("/how-it-works");
    expect(html).toContain(
      "Your Map shows a recoverable number for each of your locations, from your own data."
    );
    expect(html).toContain("$1.86M in 2025");
    expect(html).toContain("$18,600 a year per location");
    expect(html).toContain(
      "Revenue figure: Zenoti 2026 Beauty and Wellness Benchmark Report, Medspa Edition (2025 data, median business)."
    );
    expect(html).toContain("$50,000 per location");
    expect(html).toContain("not from those two weeks alone");
    expect(html).toContain("paid monthly");
    expect(html).toContain("The 15% stops at day 90.");
    expect(html).not.toContain("invoiced once");
    expect(html).not.toContain("That's what the performance fee is calculated on");
    expect(html).not.toContain("$80,000");
    expect(html).not.toContain("$220,000");
    expect(html).not.toContain("AmSpa median and top-quartile");
  });
});

describe("llms.txt", () => {
  const text = readFileSync(path.resolve(__dirname, "../../public/llms.txt"), "utf8");

  it("lists the three prices and does not price the 2 to 4 path", () => {
    expect(text).toContain("$7,500");
    expect(text).toContain("$3,500");
    const pathCopy = text.slice(text.indexOf("## 2 to 4 locations"));
    expect(pathCopy).not.toContain("$");
    expect(pathCopy.toLowerCase()).not.toContain("starting at");
    expect(text).not.toContain("—");
  });
});
