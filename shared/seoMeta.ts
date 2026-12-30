/**
 * Shared SEO metadata for every public route.
 */

export const BASE_URL = "https://www.etienneagency.com";
export const OG_IMAGE = `${BASE_URL}/images/og-image.png`;
export const SITE_NAME = "Etienne";

export interface PageMeta {
  title: string;
  description: string;
  ogImage?: string;
}

const staticRoutes: Record<string, PageMeta> = {
  "/": {
    title: "Revenue Recovery for Multi-Location Medspas | Free Leakage Map | Etienne",
    description:
      "Find the revenue your medspa locations are leaking. Free 48-hour Leakage Map from one Zenoti, Boulevard, or Mangomint CSV. Then a 90-day engine that gets it back, with 15% only on measured recovery, paid monthly through day 90.",
  },
  "/how-it-works": {
    title: "How Etienne Works: Free Leakage Map, 90-Day Exit Engine, Operator's Desk",
    description:
      "Three steps. Free 48-hour Leakage Map from one CSV. 90-day Exit Engine at $7,500 plus 15% of measured recovery, paid monthly through day 90. Operator's Desk at $3,500 a month after the Engine. Your team executes; we make sure it happens and gets counted.",
  },
  "/med-spas": {
    title: "Multi-Location Med Spa Consulting That Recovers Lost Revenue | Etienne",
    description:
      "For multi-location medspa groups on Zenoti, Boulevard, or Mangomint. Free Leakage Map in 48 hours, then a 90-day Exit Engine: $7,500 plus 15% of measured recovery, paid monthly through day 90, with a $50K floor and no performance fee if nothing moves.",
  },
  "/industries": {
    title: "Multi-Location Med Spa Consulting That Recovers Lost Revenue | Etienne",
    description:
      "For multi-location medspa groups on Zenoti, Boulevard, or Mangomint. Free Leakage Map in 48 hours, then a 90-day Exit Engine: $7,500 plus 15% of measured recovery, paid monthly through day 90, with a $50K floor and no performance fee if nothing moves.",
  },
  "/calculator": {
    title: "Revenue Gap Calculator for Multi-Location Medspas | Etienne",
    description:
      "See how much revenue your medspa locations are losing to no-shows, utilization gaps, and missed rebookings. Free, using the Zenoti 2025 medspa no-show rate, the Zenoti 2025 utilization median, and the Zenoti 2024 average medspa rebooking within 24 hours.",
  },
  "/tools/no-show-calculator": {
    title: "No-Show Rate and Cost Calculator for Salons and Med Spas | Etienne",
    description:
      "Enter your own appointments, no-shows, and average ticket. See your no-show rate and what those missed visits cost you each month and year.",
  },
  "/contact": {
    title: "Get in Touch | Etienne",
    description:
      "Talk to Jim. We'll walk you through what a free Leakage Map would surface from your booking data. No pitch deck. No commitment.",
  },
  "/about": {
    title: "About Etienne | Exit-Ready Operations for Medspas",
    description:
      "Etienne runs the operating system that turns multi-location medspa groups into the kind of business PE buyers pay a premium for. Free 48-hour Leakage Map to start.",
  },
  "/privacy": {
    title: "Privacy Policy | Etienne",
    description: "Read the Etienne Agency privacy policy. Learn how we collect, use, and protect your data.",
  },
  "/terms": {
    title: "Terms of Service | Etienne",
    description: "Read the Etienne Agency terms of service and conditions of use.",
  },
  "/sample-audit": {
    title: "Sample Leakage Map | See What You Get | Etienne",
    description:
      "See a real Leakage Map before you send a CSV. Yours arrives in 48 hours with your actual numbers.",
  },
};

const industryRoutes: Record<string, PageMeta> = {};

const industryNames: Record<string, string> = {};

const breadcrumbLabels: Record<string, string> = {
  "/how-it-works": "How It Works",
  "/med-spas": "Med Spas",
  "/industries": "Med Spas",
  "/calculator": "Revenue Gap Calculator",
  "/tools/no-show-calculator": "No-show calculator",
  "/contact": "Get in Touch",
  "/about": "About",
  "/privacy": "Privacy Policy",
  "/terms": "Terms of Service",
  "/sample-audit": "Sample Leakage Map",
};

export function getBreadcrumbJsonLd(pathname: string): object | null {
  if (pathname === "/") return null;

  const items: { name: string; url: string }[] = [
    { name: "Home", url: BASE_URL },
  ];

  if (breadcrumbLabels[pathname]) {
    items.push({ name: breadcrumbLabels[pathname], url: `${BASE_URL}${pathname}` });
  }

  if (items.length < 2) return null;

  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function getPageMeta(pathname: string): PageMeta {
  if (staticRoutes[pathname]) return staticRoutes[pathname];
  return staticRoutes["/"];
}
