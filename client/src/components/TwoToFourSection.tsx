/**
 * Second path for operators with 2 to 4 locations.
 * No dollar amount, no price range, and no "starting at" on this path.
 * The free Process Map is the first step. Price is discussed on the call after the map.
 */

import { Button } from "@/components/ui/button";
import { ArrowRight } from "lucide-react";
import { trackCTAClick } from "@/lib/analytics";
import { useRevealAnimation } from "@/hooks/useRevealAnimation";

const PROCESS_MAP_MAILTO =
  "mailto:jim@etienneagency.com?subject=" +
  encodeURIComponent("Free Process Map") +
  "&body=" +
  encodeURIComponent(
    "I run 2 to 4 locations. Here is how follow-up, rebooking, no-show recovery, counts, and end-of-day reporting work across them today:\n\n"
  );

const PROCESS_MAP_CALL =
  "https://calendly.com/jim-etienneagency/30min?utm_source=website&utm_medium=cta&utm_campaign=two_to_four&utm_content=book_a_call";

const steps = [
  {
    label: "Step 1. Free Process Map",
    body: "Send a short note on how follow-up, rebooking, no-show recovery, counts, and end-of-day reporting actually happen across your locations, plus any export you already pull. Within 48 hours you get the few manual processes eating the most staff time, ranked, and a short Loom from Jim showing which one to fix first. Free. Yours to keep.",
  },
  {
    label: "Step 2. One process, fixed and running",
    body: "We take that first process off your team and leave it working the same way at every location, so your people stop rebuilding it by hand.",
  },
  {
    label: "Step 3. Keep it running",
    body: "We keep that process working and take the next one off the list, so the fix doesn't slide back onto whoever has a free hour.",
  },
];

export default function TwoToFourSection() {
  const { ref, inView } = useRevealAnimation<HTMLElement>({ threshold: 0.15 });

  return (
    <section
      ref={ref}
      id="two-to-four"
      className="relative py-20 md:py-28 lg:py-36 section-gradient-alt overflow-hidden"
    >
      <div className="container relative z-10">
        <div
          className={`max-w-3xl mx-auto transition-all duration-[var(--duration-reveal)] ${
            inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <p className="section-label">FOR OWNERS OF 2 TO 4 LOCATIONS</p>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-foreground leading-[1.05] mb-6">
            Stop being the person who holds the week together across your locations.
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-10">
            You run 2 to 4 locations. Too much of the week still depends on someone remembering to do it. The follow-up only happens when the front desk isn't slammed. Rebooking dies when one person is out. Counts and the end-of-day numbers get rebuilt in a spreadsheet, often by you, after everyone else has gone home.
          </p>

          <ol className="space-y-6 mb-10">
            {steps.map((step, i) => (
              <li key={step.label} className="rounded-2xl border border-border/60 bg-white/80 p-6 sm:p-7">
                <p className="text-xs font-semibold uppercase tracking-wider text-primary mb-2">
                  {step.label}
                </p>
                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">{step.body}</p>
                {i === 0 && (
                  <a href={PROCESS_MAP_MAILTO} className="inline-block mt-5">
                    <Button
                      className="rounded-full px-6 py-5 h-auto text-sm font-semibold bg-primary text-primary-foreground hover:bg-[#00BF99] shadow-lg shadow-primary/25 btn-primary-pill"
                      onClick={() =>
                        trackCTAClick("Get my free Process Map", "Two to Four", "primary")
                      }
                    >
                      Get my free Process Map
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </a>
                )}
              </li>
            ))}
          </ol>

          <p className="text-base text-foreground leading-relaxed mb-5">
            <span className="font-semibold">After the map:</span> We'll go through your Process Map, what we'd fix first, and the price, on a live call with Jim.
          </p>
          <a href={PROCESS_MAP_CALL} target="_blank" rel="noopener noreferrer" className="inline-block">
            <Button
              className="rounded-full px-6 py-5 h-auto text-sm font-semibold bg-white border-2 border-border text-foreground hover:border-primary/40 hover:bg-primary/5"
              onClick={() => trackCTAClick("Book a call with Jim", "Two to Four", "secondary")}
            >
              Book a call with Jim
            </Button>
          </a>
        </div>
      </div>
    </section>
  );
}
