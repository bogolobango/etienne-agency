/**
 * Single insight article. Reading column plus a sticky table of contents
 * and a 20-minute walkthrough card on desktop. One column on small screens.
 */

import { useMemo } from "react";
import { Link, useParams } from "wouter";
import type { InsightPost } from "@/content/insights/types";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { AuditCallCta } from "@/components/insights/AuditCallCta";
import { InsightBlocks } from "@/components/insights/InsightBlocks";
import { JsonLd } from "@/components/insights/JsonLd";
import { TableOfContents } from "@/components/insights/TableOfContents";
import { useActiveHeading } from "@/components/insights/useActiveHeading";
import { formatInsightDate } from "@/content/insights/format";
import { getInsight } from "@/content/insights/loadInsights";
import { articleJsonLd, getRouteMeta } from "@/content/insights/seo";
import { usePageView } from "@/hooks/usePageView";
import { useScrollTracking } from "@/hooks/useScrollTracking";
import { useSEO } from "@/hooks/useSEO";
import { trackNavigationClick } from "@/lib/analytics";
import NotFound from "./NotFound";

export default function InsightArticle() {
  const params = useParams<{ slug?: string }>();
  const post = params.slug ? getInsight(params.slug) : undefined;
  if (!post) return <MissingInsight />;
  return <ArticleView post={post} />;
}

function MissingInsight() {
  useSEO("/insights", {
    title: "Insight not found | Etienne",
    description: "That note is not on the Insights page.",
  });
  return <NotFound />;
}

function ArticleView({ post }: { post: InsightPost }) {
  const meta = getRouteMeta(`/insights/${post.slug}`);
  usePageView(`Insights: ${post.slug}`);
  useScrollTracking(`Insights: ${post.slug}`);
  useSEO(`/insights/${post.slug}`, meta);

  const headingIds = useMemo(() => post.toc.map((item) => item.id), [post]);
  const activeId = useActiveHeading(headingIds);

  return (
    <div id="main-content" className="min-h-screen">
      <JsonLd data={articleJsonLd(post)} />
      <Header />

      <article className="pb-20 pt-28 md:pt-32">
        <div className="container">
          <div className="lg:grid lg:grid-cols-[minmax(0,720px)_280px] lg:justify-center lg:gap-12 xl:gap-16">
            <div className="min-w-0 max-w-[720px]">
              <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted-foreground">
                <ol className="flex flex-wrap items-center gap-2">
                  <li>
                    <Link
                      href="/insights"
                      onClick={() => trackNavigationClick("Insights", "/insights", "breadcrumb")}
                      className="underline decoration-primary/40 underline-offset-4 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Insights
                    </Link>
                  </li>
                  <li aria-hidden="true">/</li>
                  <li aria-current="page" className="text-foreground">
                    {post.category}
                  </li>
                </ol>
              </nav>

              <header>
                <p className="section-label">{post.category}</p>
                <h1 className="font-display text-4xl leading-tight text-foreground sm:text-5xl">
                  {post.title}
                </h1>
                <p className="mt-5 text-sm text-muted-foreground">
                  <span className="text-highlight-teal">{post.readTime}</span>
                  <span aria-hidden="true"> · </span>
                  <time dateTime={post.date}>{formatInsightDate(post.date)}</time>
                  <span aria-hidden="true"> · </span>
                  <span>{post.author}</span>
                </p>
              </header>

              <details className="mt-8 rounded-2xl border border-border bg-card lg:hidden">
                <summary className="min-h-11 cursor-pointer px-4 py-3 text-sm font-semibold text-foreground">
                  On this page
                </summary>
                <div className="px-2 pb-4">
                  <TableOfContents items={post.toc} activeId={activeId} showLabel={false} />
                </div>
              </details>

              <div className="mt-8">
                <InsightBlocks blocks={post.blocks} />
              </div>

              <AuditCallCta placement="article" />
            </div>

            <aside className="hidden lg:block">
              <div className="sticky top-[4.75rem] flex max-h-[calc(100svh-9rem)] min-h-0 flex-col gap-2 overflow-hidden">
                <div className="min-h-0 flex-1 overflow-y-auto rounded-2xl border border-border bg-card p-3">
                  <TableOfContents items={post.toc} activeId={activeId} dense />
                </div>
                <AuditCallCta placement="sidebar" />
              </div>
            </aside>
          </div>
        </div>
      </article>

      <Footer />
    </div>
  );
}
