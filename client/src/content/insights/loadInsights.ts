/**
 * Loads every Insights post from this directory.
 * Add a post by dropping a .md file here. The filename is the slug,
 * and the frontmatter slug must match it.
 */

import { parseInsight } from "./parseInsight";
import type { InsightPost } from "./types";

const rawModules = import.meta.glob("./*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

function loadAll(): InsightPost[] {
  const posts = Object.entries(rawModules).map(([filePath, raw]) => {
    const filename = filePath.split("/").pop() ?? filePath;
    const fallbackSlug = filename.replace(/\.md$/, "");
    if (typeof raw !== "string") {
      throw new Error(`Insight file did not load as text: ${filePath}`);
    }
    return parseInsight(raw, fallbackSlug);
  });

  const seen = new Set<string>();
  for (const post of posts) {
    if (seen.has(post.slug)) {
      throw new Error(`Duplicate insight slug: ${post.slug}`);
    }
    seen.add(post.slug);
  }

  return posts.sort((a, b) => {
    if (a.date === b.date) return a.title.localeCompare(b.title);
    return a.date < b.date ? 1 : -1;
  });
}

export const insights: InsightPost[] = loadAll();

export function getAllInsights(): InsightPost[] {
  return insights;
}

export function getInsight(slug: string): InsightPost | undefined {
  return insights.find((post) => post.slug === slug);
}

export function getInsightByPath(pathname: string): InsightPost | undefined {
  const prefix = "/insights/";
  if (!pathname.startsWith(prefix)) return undefined;
  const slug = pathname.slice(prefix.length);
  if (!slug || slug.includes("/")) return undefined;
  return getInsight(decodeURIComponent(slug));
}

/** Newest featured post. If none are featured, the newest post. */
export function getFlagshipInsight(): InsightPost | undefined {
  if (insights.length === 0) return undefined;
  return insights.find((post) => post.featured) ?? insights[0];
}

/** Every post except the flagship, newest first. */
export function getInsightGrid(): InsightPost[] {
  const flagship = getFlagshipInsight();
  return insights.filter((post) => post.slug !== flagship?.slug);
}

export function insightArticlePaths(): string[] {
  return insights.map((post) => `/insights/${post.slug}`);
}
