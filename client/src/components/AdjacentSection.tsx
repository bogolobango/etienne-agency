/**
 * Secondary path for multi-location spas and salons on the same booking systems.
 * Medspas stay the core. No barbershop, dental, or veterinary claims.
 */

import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { trackCTAClick } from "@/lib/analytics";
import { useRevealAnimation } from "@/hooks/useRevealAnimation";

export default function AdjacentSection() {
  const { ref, inView } = useRevealAnimation<HTMLElement>({ threshold: 0.15 });

  return (
    <section
      ref={ref}
      id="spas-and-salons"
      className="relative py-20 md:py-28 lg:py-36 section-gradient-alt overflow-hidden"
    >
      <div className="container relative z-10">
        <div
          className={`max-w-3xl mx-auto text-center transition-all duration-[var(--duration-reveal)] ${
            inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <p className="section-label">SAME BOOKING SYSTEMS</p>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-foreground leading-[1.1] mb-6">
            Run a multi-location spa or salon group on Zenoti, Boulevard, or Mangomint?
          </h2>
          <div className="space-y-5 text-base sm:text-lg text-muted-foreground leading-relaxed text-left sm:text-center mb-10">
            <p>
              The Leakage Map works the same way for multi-location membership spas, day spas, and larger salon groups. One CSV, 48 hours, every leak ranked by size, with the cause named. No-shows, cancellations, rebooking gaps, and uneven provider schedules show up in the same booking data.
            </p>
            <p>
              Medspas are who we built this for. On a medspa Map, your cancellations, no-shows, rebooking and utilization are compared with Zenoti's published medspa benchmarks, and revenue with AmSpa's. For spas and salons, we use Zenoti's published benchmarks for your business type.
            </p>
          </div>
          <a href="#final-cta-section">
            <Button
              className="rounded-full px-8 py-6 h-auto text-base font-semibold bg-primary text-primary-foreground hover:bg-[#00BF99] shadow-lg shadow-primary/25 btn-primary-pill"
              onClick={() => trackCTAClick("Get my free Leakage Map", "Adjacent Spas", "primary")}
            >
              Get my free Leakage Map
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </a>
        </div>
      </div>
    </section>
  );
}
