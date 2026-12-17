import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { render } from "@/entry-prerender";
import { formatInsightDate } from "@/content/insights/format";
import { getAllInsights, getFlagshipInsight, getInsight } from "@/content/insights/loadInsights";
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

  it("loads the anonymized 154-map benchmark as the featured flagship", () => {
    expect(getAllInsights().length).toBeGreaterThanOrEqual(1);
    expect(getFlagshipInsight()?.slug).toBe("six-operational-leaks");
    expect(post?.featured).toBe(true);
    expect(post?.title).toBe(
      "We Audited 154 Multi-Location Medspas, Spas, and Salons: The 6 Operational Leaks Costing Them Revenue"
    );
    expect(post?.readTime).toMatch(/^\d+ min read$/);
  });

  it("keeps the six leak rates on the chart and in the table of contents", () => {
    const chart = post?.blocks.find((block) => block.type === "chart");
    expect(chart?.type === "chart" && chart.points.map((point) => point.value)).toEqual([
      47, 35, 34, 25, 21, 13,
    ]);
    expect(chart?.type === "chart" && chart.points.map((point) => point.detail)).toEqual([
      "72 of 154",
      "54 of 154",
      "53 of 154",
      "39 of 154",
      "32 of 154",
      "20 of 154",
    ]);
    expect(post?.toc.map((item) => item.text)).toEqual([
      "How to read these rates",
      "Phone-only booking and rescheduling",
      "Front-desk follow-up and scheduling breakdowns",
      "Membership, credit, and loyalty-point expiry",
      "Unanswered low-star reviews on secondary locations",
      "Expired promos and stale seasonal pages",
      "Broken booking links, raw form code, and wrong portals",
      "A self-audit for this week",
      "What the paid audit call is for",
    ]);
  });
});

describe("insights routes and prerender", () => {
  it("registers the index and every slug, and keeps homepage meta intact", () => {
    expect(insightPrerenderPaths()).toContain("/insights");
    expect(insightPrerenderPaths()).toContain("/insights/six-operational-leaks");
    expect(getRouteMeta("/").title).toBe(getPageMeta("/").title);
    expect(getRouteMeta("/insights").title).toContain("Insights");
    expect(getRouteMeta("/insights/six-operational-leaks").ogType).toBe("article");
    expect(getRouteMeta("/insights/six-operational-leaks").description).toContain("154");
    expect(getRouteMeta("/blog").canonicalPath).toBe("/insights");
  });

  it("lists every insight path in the sitemap", () => {
    const xml = readFileSync(path.resolve(__dirname, "../../../public/sitemap.xml"), "utf8");
    for (const route of insightPrerenderPaths()) {
      expect(xml).toContain(`https://etienneagency.com${route}`);
    }
  });

  it("prerenders the index, the flagship article, and the /blog redirect", () => {
    const index = render("/insights");
    expect(index).toContain("Field notes from the Process Maps");
    expect(index).toContain("We Audited 154");
    expect(index).toContain('"@type":"Article"');

    const article = render("/insights/six-operational-leaks");
    expect(article).toContain("72 of 154");
    expect(article).toContain("Phone-only booking");
    expect(article).toContain("Self-audit checklist");
    expect(article).toContain("Book a paid 20-minute audit call");
    expect(article).toContain("utm_campaign=paid_audit_call");
    expect(article).toContain('"@type":"Article"');
    expect(article.toLowerCase()).not.toContain("free audit");
    expect(article.toLowerCase()).not.toContain("free fix");
    expect(JSON.stringify(articleJsonLd(getInsight("six-operational-leaks")!))).toContain(
      '"@type":"Article"'
    );

    const blog = render("/blog");
    expect(blog).toContain('href="/insights"');
    expect(blog).toContain("This page has moved.");
    expect(blog).toContain('"@type":"Article"');
  });

  it("keeps em dashes out of the insight copy and rendered pages", () => {
    const markdown = readFileSync(
      path.resolve(__dirname, "six-operational-leaks.md"),
      "utf8"
    );
    expect(markdown).not.toContain("\u2014");
    expect(markdown).not.toContain("&" + "mdash;");
    expect(render("/insights")).not.toContain("\u2014");
    expect(render("/insights/six-operational-leaks")).not.toContain("\u2014");
    expect(render("/blog")).not.toContain("\u2014");
  });
});
