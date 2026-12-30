import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { render } from "@/entry-prerender";
import { formatInsightDate } from "@/content/insights/format";
import { getAllInsights, getFlagshipInsight, getInsight, getInsightGrid } from "@/content/insights/loadInsights";
import { buildToc, parseInsight } from "@/content/insights/parseInsight";
import { getPageMeta } from "@shared/seoMeta";
import {
  articleJsonLd,
  getRouteMeta,
  insightPrerenderPaths,
} from "@/content/insights/seo";

const FIXTURE = `---
title: "Hello field note"
description: "A short note for the parser."
slug: hello
date: 2026-01-02
category: Notes
author: "Jim Stephen"
featured: true
excerpt: "Custom excerpt"
---

Intro with **bold** and a [safe link](/calculator).

## Same heading

Body copy.

## Same heading

### Nested point

\`\`\`callout
kicker: 72 of 154
stat: 47%
title: Phone path
Still on the phone.
\`\`\`

\`\`\`chart
type: horizontal-bar
title: Sample rates
caption: Rounded shares.
Phone-only booking | 47 | 72 of 154
Broken booking links | 13 | 20 of 154
\`\`\`

\`\`\`checklist
- Call the location after 6pm.
- Click the booking button.
\`\`\`
`;

describe("insights markdown parser", () => {
  const post = parseInsight(FIXTURE, "hello");

  it("reads frontmatter, featured flag, and excerpt", () => {
    expect(post.slug).toBe("hello");
    expect(post.title).toBe("Hello field note");
    expect(post.featured).toBe(true);
    expect(post.excerpt).toBe("Custom excerpt");
    expect(post.date).toBe("2026-01-02");
    expect(formatInsightDate(post.date)).toBe("January 2, 2026");
  });

  it("builds a table of contents with stable heading ids", () => {
    expect(buildToc(post.blocks).map((item) => item.id)).toEqual([
      "same-heading",
      "same-heading-2",
      "nested-point",
    ]);
    expect(post.toc[2]).toMatchObject({ level: 3, text: "Nested point" });
  });

  it("parses callouts, charts, and checklists", () => {
    const callout = post.blocks.find((block) => block.type === "callout");
    expect(callout).toMatchObject({
      kicker: "72 of 154",
      stat: "47%",
      title: "Phone path",
    });
    const chart = post.blocks.find((block) => block.type === "chart");
    expect(chart).toMatchObject({
      chartType: "horizontal-bar",
      title: "Sample rates",
      points: [
        { label: "Phone-only booking", value: 47, detail: "72 of 154" },
        { label: "Broken booking links", value: 13, detail: "20 of 154" },
      ],
    });
    const checklist = post.blocks.find((block) => block.type === "checklist");
    expect(checklist?.type === "checklist" && checklist.items).toHaveLength(2);
  });

  it("rejects a slug that does not match the filename", () => {
    expect(() => parseInsight(FIXTURE, "other")).toThrow(/does not match filename/);
  });
});

describe("flagship insight post", () => {
  const post = getInsight("six-operational-leaks");

  it("loads the 154-group benchmark as the featured flagship", () => {
    expect(getAllInsights()).toHaveLength(17);
    expect(getFlagshipInsight()?.slug).toBe("six-operational-leaks");
    expect(post?.featured).toBe(true);
    expect(post?.title).toBe(
      "Six Places Your Locations Are Quietly Losing Bookings (Live Browser Check of 153 Groups)"
    );
    expect(post?.description.startsWith("I checked 180")).toBe(true);
    expect(post?.readTime).toMatch(/^\d+ min read$/);
  });

  it("keeps the six leak rates on the chart and in the table of contents", () => {
    const chart = post?.blocks.find((block) => block.type === "chart");
    expect(chart?.type === "chart" && chart.points.map((point) => point.value)).toEqual([
      80, 51, 29, 8, 3, 2,
    ]);
    expect(chart?.type === "chart" && chart.points.map((point) => point.detail)).toEqual([
      "123 of 153",
      "78 of 153",
      "45 of 153",
      "12 of 153",
      "5 of 153",
      "3 of 153",
    ]);
    expect(post?.toc.map((item) => item.text)).toEqual([
      "The six public leaks across 153 groups",
      "1. No deposit or card requirement stated before personal details: 123 of 153 groups (80%)",
      "2. No cancellation or no-show terms visible before personal details: 78 of 153 groups (51%)",
      "3. No working online booking calendar reached: 45 of 153 groups (29%)",
      "4. Phone-only rules for some services or for cancelling: 12 of 153 groups (8%)",
      "5. Static appointment request form instead of a live calendar: 5 of 153 groups (3%)",
      "6. Verified broken booking or request links: 3 of 153 groups (2%)",
      "Why this adds up across locations",
      "Check your own locations",
      "See what a new client sees across your locations",
    ]);
  });
});

describe("phone-only rescheduling post", () => {
  const post = getInsight("phone-only-rescheduling");

  it("loads under the flagship in the grid", () => {
    expect(post?.featured).toBe(false);
    expect(post?.slug).toBe("phone-only-rescheduling");
    expect(post?.title).toContain("Making Clients Call to Book or Reschedule");
    expect(getAllInsights().some((item) => item.slug === "phone-only-rescheduling")).toBe(true);
    expect(getFlagshipInsight()?.slug).not.toBe("phone-only-rescheduling");
  });
});

describe("approved follow-up posts", () => {
  const slugs = [
    "membership-credit-expiry",
    "front-desk-follow-up",
    "secondary-location-reviews",
    "expired-promos-stale-pages",
    "broken-booking-links-self-audit",
  ];

  it("keeps posts 3 to 7 in the grid under the flagship", () => {
    expect(getAllInsights().filter((post) => post.featured).map((post) => post.slug)).toEqual([
      "six-operational-leaks",
    ]);
    for (const slug of slugs) {
      const post = getInsight(slug);
      expect(post?.featured).toBe(false);
      expect(post?.title.length).toBeGreaterThan(20);
      expect(getInsightGrid().some((item) => item.slug === slug)).toBe(true);
    }
  });
});

describe("insights routes and prerender", () => {
  it("registers the index and every slug, and keeps homepage meta intact", () => {
    expect(insightPrerenderPaths()).toContain("/insights");
    expect(insightPrerenderPaths()).toContain("/insights/six-operational-leaks");
    expect(insightPrerenderPaths()).toContain("/insights/phone-only-rescheduling");
    expect(insightPrerenderPaths()).toContain("/insights/membership-credit-expiry");
    expect(insightPrerenderPaths()).toContain("/insights/front-desk-follow-up");
    expect(insightPrerenderPaths()).toContain("/insights/secondary-location-reviews");
    expect(insightPrerenderPaths()).toContain("/insights/expired-promos-stale-pages");
    expect(insightPrerenderPaths()).toContain("/insights/broken-booking-links-self-audit");
    expect(getRouteMeta("/").title).toBe(getPageMeta("/").title);
    expect(getRouteMeta("/insights").title).toContain("Insights");
    expect(getRouteMeta("/insights/six-operational-leaks").ogType).toBe("article");
    expect(getRouteMeta("/insights/six-operational-leaks").description).toContain("153");
    expect(getRouteMeta("/blog").canonicalPath).toBe("/insights");
  });

  it("lists every insight path in the sitemap", () => {
    const xml = readFileSync(path.resolve(__dirname, "../../../public/sitemap.xml"), "utf8");
    for (const route of insightPrerenderPaths()) {
      expect(xml).toContain(`https://www.etienneagency.com${route}`);
    }
  });

  it("prerenders the index, the flagship article, and the /blog redirect", () => {
    const index = render("/insights");
    expect(index).toContain("What I found in the audits");
    expect(index).toContain("Six Places Your Locations Are Quietly Losing Bookings");
    expect(index).toContain("Making Clients Call to Book or Reschedule");
    expect(index).toContain('"@type":"Article"');

    const article = render("/insights/six-operational-leaks");
    expect(article).toContain("123 of 153");
    expect(article).toContain("No deposit or card stated pre-PII");
    expect(article).toContain("Self-audit checklist");
    expect(article).toContain("Book a 20-minute walkthrough");
    expect(article).toContain("Book the 20-minute call");
    expect(article).toContain("The call is free.");
    expect(article).toContain("Fixes are paid.");
    expect(article).toContain("utm_campaign=twenty_minute_call");
    expect(article).toContain('"@type":"Article"');
    assertOffer(article);

    const followUp = render("/insights/phone-only-rescheduling");
    expect(followUp).toContain("12 of 153");
    expect(followUp).toContain("Book the 20-minute call");
    expect(followUp).toContain("The call is free.");
    assertOffer(followUp);
    expect(followUp).toContain('"@type":"Article"');
    expect(JSON.stringify(articleJsonLd(getInsight("six-operational-leaks")!))).toContain(
      '"@type":"Article"'
    );

    const blog = render("/blog");
    expect(blog).toContain('href="/insights"');
    expect(blog).toContain("This page has moved.");
    expect(blog).toContain('"@type":"Article"');
  });

  it("keeps em dashes out of the insight copy and rendered pages", () => {
    for (const file of markdownFiles()) {
      const markdown = readFileSync(file, "utf8");
      expect(markdown).not.toContain("\u2014");
      expect(markdown).not.toContain("&" + "mdash;");
    }
    for (const route of ["/blog", ...insightPrerenderPaths()]) {
      expect(render(route), route).not.toContain("\u2014");
    }
  });
});

describe("insights voice and labels", () => {
  const pages = ["/blog", ...insightPrerenderPaths()];

  it("keeps first person, and drops internal labels, from markdown, UI, SEO, and rendered pages", () => {
    for (const file of voiceFiles()) {
      assertVoice(path.basename(file), readFileSync(file, "utf8"));
    }

    for (const route of pages) {
      const meta = getRouteMeta(route);
      assertVoice(`${route} title`, meta.title);
      assertVoice(`${route} description`, meta.description);
      assertVoice(route, insightsSurface(render(route)));
    }
  });
});

function markdownFiles(): string[] {
  return readdirSync(__dirname)
    .filter((name) => name.endsWith(".md"))
    .map((name) => path.join(__dirname, name));
}

function voiceFiles(): string[] {
  const components = path.resolve(__dirname, "../../components/insights");
  return [
    ...markdownFiles(),
    path.join(__dirname, "seo.ts"),
    path.resolve(__dirname, "../../pages/InsightsIndex.tsx"),
    path.resolve(__dirname, "../../pages/InsightArticle.tsx"),
    path.resolve(__dirname, "../../pages/BlogRedirect.tsx"),
    ...readdirSync(components)
      .filter((name) => name.endsWith(".ts") || name.endsWith(".tsx"))
      .map((name) => path.join(components, name)),
  ];
}

function insightsSurface(html: string): string {
  return html
    .replace(/<header\b[\s\S]*?<\/header>/gi, "")
    .replace(/<footer\b[\s\S]*?<\/footer>/gi, "");
}

function assertVoice(label: string, text: string) {
  const voice = text.match(/\b(we|us|our)\b/gi);
  expect(voice, label).toBeNull();
  expect(text.toLowerCase(), label).not.toContain("batch 1");
  expect(text.toLowerCase(), label).not.toMatch(/\bmuse\b/);
  expect(text, label).not.toContain("\u2014");
  assertOffer(text);
}

function assertOffer(text: string) {
  const lower = text.toLowerCase();
  expect(lower).not.toContain("free audit");
  expect(lower).not.toContain("free fix");
  expect(lower).not.toContain("free implementation");
  expect(lower).not.toContain("paid call");
  expect(lower).not.toContain("paid 20-minute");
}
