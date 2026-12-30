import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { render } from "../entry-prerender";

const SOURCE_2026_PDF =
  "https://cdn.sanity.io/files/10yku790/production/50fdebad6656fc2eeb71ebcb4239916b03ed1906.pdf";
const SOURCE_CANCELLATION_GUIDELINE =
  "https://www.zenoti.com/thecheckin/medspa-cancellation-rate";
const SOURCE_2025_REBOOKING =
  "https://zenoti.com/thecheckin/beauty-wellness-industry-statistics-2025";

function visibleText(html: string): string {
  return html
    .replace(/<[^>]+>/g, "")
    .replace(/&#x27;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

describe("homepage problem section claim labels", () => {
  const home = render("/");
  const text = visibleText(home);

  it("drops the old claim phrases from the rendered homepage", () => {
    expect(text).not.toContain("widest gap of any metric");
    expect(text).not.toContain("top 10% used 80%");
    expect(text).not.toContain("The average medspa");
  });

  it("shows the corrected claim labels and the three source URLs", () => {
    expect(text).toContain("Medspas cancelled 14% of appointments in 2025");
    expect(text).toContain("medspa no-show rate");
    expect(text).toContain("Zenoti's guideline calls under 10% top-performing");
    expect(text).toContain("Medspas at the 90th percentile used 80%");
    expect(text).toContain("the widest spread of any vertical Zenoti tracks");
    expect(text).toContain("per-metric percentiles");
    expect(home).toContain(SOURCE_2026_PDF);
    expect(home).toContain(SOURCE_CANCELLATION_GUIDELINE);
    expect(home).toContain(SOURCE_2025_REBOOKING);
  });

  it("uses the reviewer follow-up claim labels on the homepage", () => {
    expect(text).not.toContain("The biggest leak is the first rebook");
    expect(text).not.toContain("Medspas rebooked 40%");
    expect(text).not.toContain("Every multi-location operator we talk to");
    expect(text).toContain(
      "First rebooks cancel more often: 37%, in Zenoti's analysis of locations with rebooking rates above 30%."
    );
    expect(text).toContain(
      "The typical medspa rebooked 40% of clients within 24 hours in 2024."
    );

    const source = readFileSync(
      path.resolve(__dirname, "../components/ProblemSection.tsx"),
      "utf8"
    );
    const cancellationBlock = source.slice(
      source.indexOf('label: "Cancellation rate"'),
      source.indexOf('label: "Staff utilization"')
    );
    expect(cancellationBlock).toContain('topLabel: "Zenoti guideline"');
    expect(source).toContain('stat.topLabel ?? "Top performer"');
    expect(source.slice(source.indexOf('label: "Staff utilization"'))).not.toContain(
      "topLabel:"
    );
  });
});
