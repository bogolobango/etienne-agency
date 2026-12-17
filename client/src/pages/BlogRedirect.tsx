/**
 * Legacy /blog URL. Sends people to /insights.
 * The prerendered file also carries a meta refresh and the index schema.
 */

import { useEffect } from "react";
import { Link, useLocation } from "wouter";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { JsonLd } from "@/components/insights/JsonLd";
import { getRouteMeta, insightsIndexJsonLd } from "@/content/insights/seo";
import { useSEO } from "@/hooks/useSEO";

export default function BlogRedirect() {
  const [, setLocation] = useLocation();
  useSEO("/blog", getRouteMeta("/blog"));

  useEffect(() => {
    setLocation("/insights", { replace: true });
  }, [setLocation]);

  return (
    <div id="main-content" className="min-h-screen">
      <JsonLd data={insightsIndexJsonLd()} />
      <Header />
      <section className="container pb-24 pt-32">
        <h1 className="font-display text-4xl text-foreground">Insights</h1>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">This page has moved.</p>
        <Link
          href="/insights"
          className="mt-6 inline-flex min-h-11 items-center text-base font-semibold text-foreground underline decoration-primary underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Continue to Insights
        </Link>
      </section>
      <Footer />
    </div>
  );
}
