/**
 * Insights index. Featured post on top, then a two-column grid.
 * One post today still fills the page. Later .md files join the grid.
 */

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { InsightCard } from "@/components/insights/InsightCard";
import { JsonLd } from "@/components/insights/JsonLd";
import { getFlagshipInsight, getInsightGrid } from "@/content/insights/loadInsights";
import { insightsIndexJsonLd, getRouteMeta } from "@/content/insights/seo";
import { usePageView } from "@/hooks/usePageView";
import { useScrollTracking } from "@/hooks/useScrollTracking";
import { useSEO } from "@/hooks/useSEO";

export default function InsightsIndex() {
  usePageView("Insights");
  useScrollTracking("Insights");
  useSEO("/insights", getRouteMeta("/insights"));

  const flagship = getFlagshipInsight();
  const rest = getInsightGrid();

  return (
    <div id="main-content" className="min-h-screen">
      <JsonLd data={insightsIndexJsonLd()} />
      <Header />

      <section className="section-gradient-alt pb-12 pt-28 md:pb-16 md:pt-36">
        <div className="container">
          <p className="section-label">Insights</p>
          <h1 className="max-w-3xl font-display text-4xl text-foreground sm:text-5xl md:text-6xl">
            Field notes from the Process Maps
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Anonymized operating benchmarks for multi-location medspas, spas, and salons.
            Counts from real Process Maps, with every practice left unnamed.
          </p>
        </div>
      </section>

      <section className="pb-20 md:pb-28" aria-label="Articles">
        <div className="container">
          {flagship ? <InsightCard post={flagship} featured /> : null}
          {rest.length > 0 ? (
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {rest.map((post) => (
                <InsightCard key={post.slug} post={post} />
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <Footer />
    </div>
  );
}
