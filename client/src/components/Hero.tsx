/**
 * Hero Component — Revenue Intelligence positioning, dark background.
 *
 * Changes in this revision:
 *  - Single primary surface: an inline HeroCalculator that personalizes
 *    the recovery estimate from the visitor's own inputs. Removes the
 *    old dual-CTA dilution ("Book a Call" + "See the Platform").
 *  - Secondary path is a small text link, not a second button.
 *  - Ambient depth (dust motes + teal radial accent) is preserved —
 *    just restrained to let the calculator dominate visual weight.
 */

import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { trackCTAClick } from "@/lib/analytics";
import HeroCalculator from "@/components/HeroCalculator";
import FloatingDustMotes from "@/components/FloatingDustMotes";

// Stagger delays for the three hero reveal blocks.
// Edit here to retune all at once; references --stagger-step (150ms) from CSS tokens.
const HERO_STAGGER_MS = [0, 150, 300];

export default function Hero() {
  // Above-the-fold: always visible on mount, no scroll trigger needed.
  const inView = true;

  return (
    <section className="relative pt-24 pb-14 sm:pt-28 sm:pb-18 md:pt-36 md:pb-24 lg:pt-44 lg:pb-32 overflow-hidden section-dark">
      <FloatingDustMotes particleCount={45} />
      {/* Ambient teal accent (kept subtle — the calculator is the centerpiece) */}
      <div
        className="absolute top-0 right-0 w-[600px] h-[600px] rounded-full pointer-events-none"
        aria-hidden="true"
        style={{
          background: "radial-gradient(circle, rgba(0, 212, 170, 0.05) 0%, transparent 70%)",
          transform: "translate(20%, -20%)",
        }}
      />
      <div className="container relative z-10">
        <div
          className={`max-w-4xl mx-auto text-center transition-all duration-[var(--duration-reveal)] ease-out ${
            inView ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          }`}
          style={{ transitionDelay: `${HERO_STAGGER_MS[0]}ms` }}
        >
          <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-primary mb-5">
            Revenue recovery for multi-location medspas on Zenoti, Boulevard, or Mangomint
          </p>

          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-white leading-[1.05] mb-6 tracking-tight">
            Find the revenue your locations are leaking.{" "}
            <span className="text-primary">Get it back in 90 days.</span>
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-white/70 leading-relaxed max-w-3xl mx-auto mb-6">
            For owners of multi-location medspas. Send one CSV and, within 48 hours, get a free Leakage Map that ranks every dollar leak across every location by size and names the cause. If you want the leaks closed, our 90-day Exit Engine writes every fix for your team, gives each one an owner and a date, and checks the numbers every Monday. You pay 15% only on recovery we can show against your locked baseline. The 15% on each month's measured recovery is paid monthly, and it stops at day 90.
          </p>

          <div className="flex flex-col items-center gap-3 mb-10">
            <a href="#final-cta-section">
              <Button
                className="rounded-full px-8 py-4 text-base sm:text-lg font-semibold bg-primary text-primary-foreground hover:bg-[#00BF99] shadow-lg shadow-primary/25 btn-primary-pill transition-colors"
                onClick={() => trackCTAClick("Get my free Leakage Map", "Hero", "primary")}
              >
                Get my free Leakage Map
              </Button>
            </a>
            <Link href="/how-it-works">
              <span
                className="inline-block px-3 py-3 text-sm text-white/70 hover:text-white underline-offset-4 hover:underline cursor-pointer"
                onClick={() => trackCTAClick("See how the 90 days work", "Hero", "secondary")}
              >
                See how the 90 days work
              </span>
            </Link>
            <p className="text-xs sm:text-sm text-white/60">
              One CSV export. Nothing to install. No call. No pitch.
            </p>
            <p className="text-sm text-white/70 max-w-xl">
              Run 2 to 4 locations and still doing the follow-ups, rebooking, and end-of-day numbers by hand?{" "}
              <a href="#two-to-four" className="text-primary hover:text-white underline underline-offset-4">
                See the path for 2 to 4 locations.
              </a>
            </p>
          </div>
        </div>

        {/* Calculator section headline + inline calculator */}
        <div
          className={`transition-all duration-[var(--duration-reveal)] ease-out ${
            inView ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          }`}
          style={{ transitionDelay: `${HERO_STAGGER_MS[1]}ms` }}
        >
          <div className="max-w-2xl mx-auto text-center mb-5">
            <h2 className="font-display text-2xl sm:text-3xl text-white mb-2">
              Two minutes. Three numbers. A first look at your leak.
            </h2>
            <p className="text-sm text-white/60">
              Punch in your last 30 days. This is an estimate from industry benchmarks. Your Leakage Map replaces it with your exact number, broken down by location, provider, and day of week. Free.
            </p>
          </div>
          <HeroCalculator />
        </div>

        {/* Supporting copy + tertiary link (not a competing button) */}
        <div
          className={`max-w-2xl mx-auto text-center mt-8 transition-all duration-[var(--duration-reveal)] ease-out ${
            inView ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          }`}
          style={{ transitionDelay: `${HERO_STAGGER_MS[2]}ms` }}
        >
          <Link href="/sample-audit">
            <span className="text-sm text-white/60 hover:text-white underline-offset-4 hover:underline cursor-pointer">
              See what a Leakage Map looks like
            </span>
          </Link>
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 text-xs text-white/40 mt-8">
            <span>Exit-ready operations for multi-location med spas</span>
            <span className="hidden sm:inline">&middot;</span>
            <span>Works with Zenoti, Boulevard &amp; Mangomint</span>
          </div>
        </div>
      </div>
    </section>
  );
}
