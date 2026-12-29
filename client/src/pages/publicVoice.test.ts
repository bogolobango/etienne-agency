import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { render } from "../entry-prerender";
import { insightPrerenderPaths } from "@/content/insights/seo";
import { getPageMeta } from "@shared/seoMeta";
import { HOMEPAGE_FAQS, MEASURED_RECOVERY_ON_CARD, QUOTABLE_SUMMARY } from "@shared/homepageCopy";
import { buildReportEmail } from "../../../server/revenue-report.schema";

const ROOT = path.resolve(__dirname, "../../..");

const PRERENDER_ROUTES = [
  "/",
  "/how-it-works",
  "/med-spas",
  "/industries",
  "/about",
  "/contact",
  "/privacy",
  "/terms",
  "/blog",
  ...insightPrerenderPaths(),
];

const PUBLIC_SOURCE_FILES = [
  "client/src/components/Footer.tsx",
  "client/src/components/Header.tsx",
  "client/src/components/Hero.tsx",
  "client/src/components/HeroCalculator.tsx",
  "client/src/components/InteractiveSolutions.tsx",
  "client/src/components/ProblemSection.tsx",
  "client/src/components/SocialProofSection.tsx",
  "client/src/components/TwoStepClose.tsx",
  "client/src/components/TwoToFourSection.tsx",
  "client/src/components/AdjacentSection.tsx",
  "client/src/components/EarlyAdopterSection.tsx",
  "client/src/components/FaqSection.tsx",
  "client/src/components/FitSection.tsx",
  "client/src/components/FounderSection.tsx",
  "client/src/components/SundayProblemSection.tsx",
  "client/src/components/ValuationSection.tsx",
  "client/src/components/ScrollCTA.tsx",
  "client/src/pages/Home.tsx",
  "client/src/pages/HowItWorks.tsx",
  "client/src/pages/Industries.tsx",
  "client/src/pages/About.tsx",
  "client/src/pages/Contact.tsx",
  "client/src/pages/Calculator.tsx",
  "client/src/pages/SampleAudit.tsx",
  "client/src/pages/Privacy.tsx",
  "client/src/pages/Terms.tsx",
  "client/src/pages/InsightsIndex.tsx",
  "client/src/pages/InsightArticle.tsx",
  "client/src/pages/BlogRedirect.tsx",
  "client/src/pages/NotFound.tsx",
  "shared/seoMeta.ts",
  "shared/homepageCopy.ts",
  "client/public/llms.txt",
  "client/index.html",
  "server/revenue-report.schema.ts",
  "api/contact.ts",
  "server/index.ts",
];

describe("public LinkedIn references", () => {
  it("keeps LinkedIn out of the footer, public source, metadata, and prerendered pages", () => {
    const footer = readFileSync(path.join(ROOT, "client/src/components/Footer.tsx"), "utf8");
    expect(footer.toLowerCase()).not.toContain("linkedin");
    expect(footer).toContain("mailto:jim@etienneagency.com");

    for (const file of PUBLIC_SOURCE_FILES) {
      const text = readFileSync(path.join(ROOT, file), "utf8");
      expect(text.toLowerCase(), file).not.toContain("linkedin");
    }

    for (const route of PRERENDER_ROUTES) {
      const html = render(route);
      expect(html.toLowerCase(), route).not.toContain("linkedin");
      expect(html, route).toContain("mailto:jim@etienneagency.com");
    }

    for (const pathname of ["/", "/how-it-works", "/med-spas", "/contact", "/about", "/privacy", "/calculator", "/sample-audit"]) {
      const meta = getPageMeta(pathname);
      expect(`${meta.title} ${meta.description}`.toLowerCase(), pathname).not.toContain("linkedin");
    }
  });
});

describe("public first-person voice", () => {
  it("keeps standalone we/us/our out of prerendered pages, metadata, and shared copy", () => {
    for (const route of PRERENDER_ROUTES) {
      assertNoCompanyVoice(route, visibleText(render(route)));
    }

    for (const pathname of ["/", "/how-it-works", "/med-spas", "/industries", "/calculator", "/contact", "/about", "/privacy", "/terms", "/sample-audit"]) {
      const meta = getPageMeta(pathname);
      assertNoCompanyVoice(`${pathname} title`, meta.title);
      assertNoCompanyVoice(`${pathname} description`, meta.description);
    }

    assertNoCompanyVoice("quotable summary", QUOTABLE_SUMMARY);
    assertNoCompanyVoice("measured recovery", MEASURED_RECOVERY_ON_CARD);
    for (const faq of HOMEPAGE_FAQS) {
      assertNoCompanyVoice(`faq q: ${faq.q}`, faq.q);
      assertNoCompanyVoice(`faq a: ${faq.q}`, faq.a);
    }

    const llms = readFileSync(path.join(ROOT, "client/public/llms.txt"), "utf8");
    assertNoCompanyVoice("llms.txt", llms);

    const report = buildReportEmail({
      email: "owner@example.com",
      name: "Alex",
      company: "Sample",
      locations: 5,
      apptsPerLocation: 250,
      avgTicket: 216,
    });
    assertNoCompanyVoice("report subject", report.subject);
    assertNoCompanyVoice("report text", report.text);
    assertNoCompanyVoice("report html", visibleText(report.html));
  });

  it("keeps standalone we/us/our out of public page and component copy", () => {
    for (const file of PUBLIC_SOURCE_FILES) {
      const raw = readFileSync(path.join(ROOT, file), "utf8");
      assertNoCompanyVoice(file, visitorCopy(raw));
    }

    const insightDir = path.join(ROOT, "client/src/content/insights");
    for (const name of readdirSync(insightDir).filter((entry) => entry.endsWith(".md"))) {
      const markdown = readFileSync(path.join(insightDir, name), "utf8");
      assertNoCompanyVoice(name, markdown);
    }
  });
});

function visibleText(html: string): string {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"');
}

function visitorCopy(source: string): string {
  return source
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/(^|[^:])\/\/.*$/gm, "$1")
    .replace(/"en-US"/g, '"locale"')
    .replace(/'en-US'/g, "'locale'")
    .replace(/We're closed but will call back by 10 AM tomorrow\./g, "The location is closed but will call back by 10 AM tomorrow.")
    .replace(/areaServed:\s*"US"/g, 'areaServed: "United States"');
}

function assertNoCompanyVoice(label: string, text: string) {
  const cleaned = text
    .replace(/Is there a path for us\?/gi, "Is there a path for a group this size?")
    .replace(/\bUS\b/g, "United States");
  const voice = cleaned.match(/\b(we|us|our)\b/gi);
  expect(voice, `${label}: ${voice?.join(", ") ?? ""}`).toBeNull();
}
