/**
 * Route metadata, breadcrumbs, and JSON-LD for Insights.
 * Prerender and the pages both read from here so a new .md file
 * picks up a title, description, canonical, and Article schema.
 */

import { BASE_URL, OG_IMAGE, getBreadcrumbJsonLd, getPageMeta, type PageMeta } from "@shared/seoMeta";
import {
  getAllInsights,
  getFlagshipInsight,
  getInsightByPath,
  insightArticlePaths,
} from "./loadInsights";
import type { InsightPost } from "./types";

export interface RouteMeta extends PageMeta {
  ogType?: "website" | "article";
  canonicalPath?: string;
}

export const INSIGHTS_INDEX_META: RouteMeta = {
  title: "Insights | Multi-Location Medspa Benchmarks | Etienne",
  description:
    "Field notes for multi-location medspa, spa, and salon operators. Anonymized benchmarks from Etienne Process Maps, with the leaks named.",
  ogType: "website",
};

export function insightPrerenderPaths(): string[] {
  return ["/insights", ...insightArticlePaths()];
}

export function getRouteMeta(pathname: string): RouteMeta {
  if (pathname === "/insights") return INSIGHTS_INDEX_META;
  if (pathname === "/blog") {
    return { ...INSIGHTS_INDEX_META, canonicalPath: "/insights" };
  }
  const post = getInsightByPath(pathname);
  if (post) {
    return {
      title: `${post.title} | Etienne`,
      description: post.description,
      ogType: "article",
    };
  }
  return getPageMeta(pathname);
}

export function getRouteBreadcrumbJsonLd(pathname: string): object | null {
  if (pathname === "/blog") return null;
  if (pathname === "/insights") {
    return breadcrumbList([
      { name: "Home", url: BASE_URL },
      { name: "Insights", url: `${BASE_URL}/insights` },
    ]);
  }
  const post = getInsightByPath(pathname);
  if (post) {
    return breadcrumbList([
      { name: "Home", url: BASE_URL },
      { name: "Insights", url: `${BASE_URL}/insights` },
      { name: post.title, url: articleUrl(post) },
    ]);
  }
  return getBreadcrumbJsonLd(pathname);
}

export function articleJsonLd(post: InsightPost): object {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: post.description,
    datePublished: post.date,
    dateModified: post.date,
    author: {
      "@type": "Person",
      name: post.author,
      url: `${BASE_URL}/about`,
    },
    publisher: {
      "@type": "Organization",
      name: "Etienne",
      url: BASE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${BASE_URL}/images/logo.png`,
      },
    },
    image: [OG_IMAGE],
    mainEntityOfPage: articleUrl(post),
    articleSection: post.category,
  };
}

export function insightsIndexJsonLd(): object {
  const posts = getAllInsights();
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": `${BASE_URL}/insights`,
        name: "Etienne Insights",
        description: INSIGHTS_INDEX_META.description,
        url: `${BASE_URL}/insights`,
        blogPost: posts.map((post) => ({
          "@type": "BlogPosting",
          headline: post.title,
          url: articleUrl(post),
        })),
      },
      ...posts.map((post) => {
        const { "@context": _context, ...node } = articleJsonLd(post) as {
          "@context": string;
          [key: string]: unknown;
        };
        return node;
      }),
    ],
  };
}

export function flagshipArticleJsonLd(): object | null {
  const flagship = getFlagshipInsight();
  return flagship ? articleJsonLd(flagship) : null;
}

function articleUrl(post: InsightPost): string {
  return `${BASE_URL}/insights/${post.slug}`;
}

function breadcrumbList(items: { name: string; url: string }[]): object {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}
