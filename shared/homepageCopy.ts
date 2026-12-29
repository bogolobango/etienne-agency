/**
 * Homepage FAQ and JSON-LD. Visible answers and structured data share this
 * list so crawlers and the page say the same thing.
 *
 * The 2 to 4 location path is described with no dollar amount, no range,
 * and no "starting at". It is not an OfferCatalog item.
 */

export const QUOTABLE_SUMMARY =
  "Etienne is a revenue recovery service for multi-location medspa groups that run on Zenoti, Boulevard, or Mangomint. It starts with a free 48-Hour Leakage Map: the group exports one CSV, and Etienne returns every dollar leak across every location, ranked by size, with the cause named. The paid 90-day Exit Engine costs $7,500 plus 15% of measured recovery. Measured recovery is revenue above a baseline set in the first two weeks from the group's past booking data. The 15% on each month's measured recovery is paid monthly, and it stops at day 90. Two guarantees apply to the Engine: the $50K Floor refunds the $7,500 base if the baseline doesn't surface at least $50,000 per location in year-one recoverable revenue within 30 days, and the Zero-Movement Clause means no 15% fee if the number doesn't move. After the Engine, the Operator's Desk costs $3,500 per month, group-wide. Etienne is a service run by founder Jim Stephen, not software. Multi-location membership spas, day spas, and larger salon groups on the same booking systems can also request the Leakage Map.";

export const MEASURED_RECOVERY_ON_CARD =
  "Measured recovery is the revenue your locations bring in above a baseline I set in the first two weeks from your past booking data. If you have 12 months or more of history, each month is compared with the same month last year, adjusted for your trend before the Engine started, so a normal busy or slow season doesn't count as recovery or as a loss. If you have less history, I agree the seasonal adjustment in writing with you before the Engine starts. Gains from outside the fix queue are excluded: new locations, new providers hired after the baseline, and price increases, unless they came from a fix in the queue. Each month you get that month's recovered-revenue statement, and the 15% on that month's measured recovery is paid monthly. If I can't agree with you on a number from your own booking data, your number wins for that month. The 15% stops at day 90. After day 90, what you keep recovering is yours.";

export interface FaqEntry {
  q: string;
  a: string;
}

export const HOMEPAGE_FAQS: FaqEntry[] = [
  {
    q: "What is the Etienne Leakage Map?",
    a: "The Leakage Map is a free report that shows a multi-location medspa, spa, or salon group where it is losing revenue. You export one CSV from Zenoti, Boulevard, or Mangomint. Within 48 hours, Etienne sends back every dollar leak across every location, ranked by size, with the cause named, your numbers against industry benchmarks, and a 2-minute Loom from founder Jim Stephen on your top 3 leaks. No call and no pitch.",
  },
  {
    q: "Who is Etienne for?",
    a: "Etienne is built for owners of multi-location medspa groups on Zenoti, Boulevard, or Mangomint. Multi-location membership spa, day spa, and larger salon groups on the same systems can also use the Leakage Map. Owners of 2 to 4 locations have a separate path that starts with a free Process Map of the manual work across their locations. Single-location practices are not a fit yet.",
  },
  {
    q: "How much does Etienne cost?",
    a: "The 48-Hour Leakage Map is free. The 90-day Exit Engine costs $7,500 plus 15% of measured recovery. The Operator's Desk costs $3,500 per month, group-wide, and is available only after the Engine. The separate path for 2 to 4 location groups is priced on a live call and is not listed here.",
  },
  {
    q: "I run 2 to 4 locations. Is there a path for us?",
    a: "Yes. Groups with 2 to 4 locations can start with a free Process Map of the manual work across their locations. If you want the worst process taken off your team and kept running, Jim walks through the scope and the price on a live call. The price for this path is not listed on the site.",
  },
  {
    q: "Is Etienne software?",
    a: "No. Etienne is a service run by Jim Stephen. There is no dashboard to log into. Your team carries out the fixes in its own locations. Jim locks the baseline, writes each fix word for word, and checks the numbers every Monday.",
  },
  {
    q: "What does the Exit Engine do?",
    a: "Over 90 days, the Exit Engine sets a baseline from your past booking data, turns every leak into a scheduled fix with a named owner and a date, writes each fix word for word, reports your numbers against baseline every Monday by 9am, sends a monthly recovered-revenue statement, and builds a data room as it goes. The 15% on each month's measured recovery is paid monthly, and it stops at day 90.",
  },
  {
    q: "What does \"measured recovery\" mean?",
    a: MEASURED_RECOVERY_ON_CARD,
  },
  {
    q: "Why 15%?",
    a: "The 15% applies only to revenue above your own locked baseline, so you keep 85 cents of every recovered dollar. It is paid monthly on that month's measured recovery, and it stops at day 90. After day 90, everything you keep recovering is yours.",
  },
  {
    q: "What is the $50K Floor?",
    a: "For the Exit Engine: if the locked baseline doesn't surface at least $50,000 per location in year-one recoverable revenue within the first 30 days, Etienne refunds the full $7,500 base.",
  },
  {
    q: "What is the Zero-Movement Clause?",
    a: "For the Exit Engine: the 15% fee applies only to measured recovery above your locked baseline. It is paid monthly on that month's measured recovery, and it stops at day 90. If the number doesn't move, you owe nothing beyond the $7,500 base.",
  },
  {
    q: "What is the 48-Hour Promise?",
    a: "For the free Leakage Map: if it isn't in your inbox within 48 hours, you'll never get a follow-up email from Etienne.",
  },
  {
    q: "Do I need to give Etienne access to my booking system?",
    a: "No. The free Map runs on one CSV export. Inside the Engine, most clients share a read-only export cadence or a report login. Etienne reads your data and never changes it.",
  },
  {
    q: "What if I'm not on Zenoti, Boulevard, or Mangomint?",
    a: "If your system exports appointments, providers, and invoices to CSV, Etienne can almost certainly work with it. Mindbody and Pabau both work today.",
  },
  {
    q: "What if I have 30+ locations?",
    a: "The Engine is built for 5 to 25 locations. Above that, the cadence needs more than one analyst. Start with the free Map, and Jim will scope it honestly or point you to a better fit.",
  },
  {
    q: "Couldn't my ops person do this with AI tools?",
    a: "Some of the analysis, maybe. What recovers the money is a locked baseline nobody can argue with, a fix with a named owner and a date, and someone outside the building checking the number every Monday and asking why it didn't move.",
  },
  {
    q: "What if my team doesn't execute the fixes?",
    a: "Monday's numbers show it, with the location and the owner named, and it gets addressed that week. If a fix stalls three weeks running, Jim escalates to you with the cost of the delay in dollars.",
  },
];

export const homeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": "https://www.etienneagency.com/#organization",
      name: "Etienne Agency",
      url: "https://www.etienneagency.com",
      email: "jim@etienneagency.com",
      founder: { "@type": "Person", name: "Jim Stephen" },
      description:
        "Revenue recovery service for multi-location medspa groups on Zenoti, Boulevard, or Mangomint. Free 48-Hour Leakage Map, 90-day Exit Engine, and Operator's Desk.",
      areaServed: "US",
    },
    {
      "@type": "OfferCatalog",
      name: "Etienne offers",
      itemListElement: [
        {
          "@type": "Offer",
          name: "The 48-Hour Leakage Map",
          price: "0",
          priceCurrency: "USD",
          description:
            "Free report from one CSV export: every dollar leak across every location, ranked by size, with the cause named, delivered within 48 hours.",
        },
        {
          "@type": "Offer",
          name: "The Exit Engine",
          priceCurrency: "USD",
          description:
            "90-day engagement. $7,500 base plus 15% of measured recovery above a locked baseline. The 15% on each month's measured recovery is paid monthly, and it stops at day 90. $50K Floor and Zero-Movement Clause apply.",
          priceSpecification: {
            "@type": "PriceSpecification",
            price: "7500",
            priceCurrency: "USD",
          },
        },
        {
          "@type": "Offer",
          name: "The Operator's Desk",
          priceCurrency: "USD",
          description: "Monthly, group-wide, available only after the Exit Engine.",
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: "3500",
            priceCurrency: "USD",
            unitText: "MONTH",
          },
        },
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: HOMEPAGE_FAQS.map((faq) => ({
        "@type": "Question",
        name: faq.q,
        acceptedAnswer: { "@type": "Answer", text: faq.a },
      })),
    },
  ],
};
