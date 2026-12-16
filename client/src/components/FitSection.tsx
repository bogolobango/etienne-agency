/**
 * Who the offer is for. The 2 to 4 location path is listed separately
 * and carries no price.
 */

import { CheckCircle2, XCircle } from "lucide-react";
import { useRevealAnimation } from "@/hooks/useRevealAnimation";

const goodFit = [
  "Multi-location medspa groups on Zenoti, Boulevard, or Mangomint (the core)",
  "Multi-location membership spa, day spa, and larger salon groups on the same systems",
  "Owners, COOs, and operations directors who need fixes to actually happen across locations",
];

const notAFit = [
  "Single-location practices (the cross-location comparison doesn't apply yet)",
  "Enterprise groups at 30+ locations (the Engine cadence needs more than one analyst at that scale)",
];

export default function FitSection() {
  const { ref, inView } = useRevealAnimation<HTMLElement>({ threshold: 0.15 });

  return (
    <section
      ref={ref}
      id="fit"
      className="relative py-20 md:py-28 lg:py-36 section-gradient-alt overflow-hidden"
    >
      <div className="container relative z-10">
        <div
          className={`max-w-4xl mx-auto transition-all duration-[var(--duration-reveal)] ${
            inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-foreground leading-[1.1] text-center mb-12">
            Who this is for
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div className="card-premium p-6 sm:p-8">
              <h3 className="font-display text-xl text-foreground mb-4">Good fit</h3>
              <ul className="space-y-3">
                {goodFit.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="text-sm text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="card-premium p-6 sm:p-8">
              <h3 className="font-display text-xl text-foreground mb-4">Not a good fit</h3>
              <ul className="space-y-3">
                {notAFit.map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <XCircle className="w-4 h-4 text-[#FF6B6B] flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="text-sm text-muted-foreground">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="rounded-xl border border-border/60 bg-white/70 p-6 sm:p-8">
            <h3 className="font-display text-xl text-foreground mb-3">Second path, shown separately</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Operators with 2 to 4 locations who want the manual work across those locations taken off the team.{" "}
              <a href="#two-to-four" className="text-[#0B6E5A] font-medium underline underline-offset-2 hover:text-[#085445]">
                See the path for 2 to 4 locations.
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
