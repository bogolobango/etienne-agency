/**
 * Homepage FAQ. Answers are in the HTML at all times (native details),
 * including while a question is closed, so crawlers that do not run
 * JavaScript can read them.
 */

import { ChevronDown } from "lucide-react";
import { HOMEPAGE_FAQS, QUOTABLE_SUMMARY } from "@shared/homepageCopy";
import { useRevealAnimation } from "@/hooks/useRevealAnimation";

export default function FaqSection() {
  const { ref, inView } = useRevealAnimation<HTMLElement>({ threshold: 0.1 });

  return (
    <section
      ref={ref}
      id="faq"
      className="relative py-20 md:py-28 lg:py-36 section-gradient-alt overflow-hidden"
    >
      <div className="container relative z-10">
        <div
          className={`max-w-3xl mx-auto transition-all duration-[var(--duration-reveal)] ${
            inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-foreground text-center leading-[1.1] mb-8">
            Questions, answered
          </h2>

          <p className="text-base text-muted-foreground leading-relaxed mb-10">
            {QUOTABLE_SUMMARY}
          </p>

          <div className="space-y-3">
            {HOMEPAGE_FAQS.map((faq) => (
              <details
                key={faq.q}
                className="group border border-border/60 rounded-xl px-5 bg-white/60 open:bg-white open:shadow-sm"
              >
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-4 text-left text-base font-semibold text-foreground [&::-webkit-details-marker]:hidden">
                  <span>{faq.q}</span>
                  <ChevronDown
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>
                <p className="text-sm text-muted-foreground leading-relaxed pb-4">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
