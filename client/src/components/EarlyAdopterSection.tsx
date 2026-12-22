/**
 * Offer section. Three steps, with guarantees on the cards they apply to.
 * The 2 to 4 location path is a separate section and is not priced here.
 */

import { Button } from "@/components/ui/button";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { trackCTAClick } from "@/lib/analytics";
import { useCalculator } from "@/context/CalculatorContext";
import { formatCurrencyCompact } from "@shared/leakage";
import { MEASURED_RECOVERY_ON_CARD } from "@shared/homepageCopy";
import MagneticButton from "@/components/MagneticButton";
import SpotlightCard from "@/components/SpotlightCard";
import { CALENDLY_URL } from "@/const";
import { useRevealAnimation } from "@/hooks/useRevealAnimation";

interface Guarantee {
  title: string;
  body: string;
}

interface Step {
  stepLabel: string;
  name: string;
  priceLabel: string;
  priceSublabel: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
  bonuses: string[];
  guarantees: Guarantee[];
  highlighted: boolean;
}

const DESK_CALL = `${CALENDLY_URL}?utm_source=website&utm_medium=cta&utm_campaign=operators_desk`;

const steps: Step[] = [
  {
    stepLabel: "Step 1 of 3",
    name: "The 48-Hour Leakage Map",
    priceLabel: "$0",
    priceSublabel: "free, no commitment",
    body: "You export one CSV from Zenoti, Boulevard, or Mangomint. I send back your Leakage Map in 48 hours: every dollar leak across every location, ranked by size, with the cause named. No call. No pitch. Yours to keep even if I never speak with you.",
    ctaLabel: "Get my free Leakage Map",
    ctaHref: "#final-cta-section",
    bonuses: [
      "The Leakage Map, dollar-ranked by location, provider, and day of week",
      "Your numbers against published medspa medians and top-25% operators (Zenoti, AmSpa)",
      "A 2-minute Loom from Jim walking your top 3 leaks",
    ],
    guarantees: [
      {
        title: "The 48-Hour Promise",
        body: "If your Leakage Map isn't in your inbox in 48 hours, you'll never get a follow-up email from me.",
      },
    ],
    highlighted: false,
  },
  {
    stepLabel: "Step 2 of 3",
    name: "The Exit Engine",
    priceLabel: "$7,500 + 15%",
    priceSublabel: "of measured recovery. 90-day engagement.",
    body: "Your team executes. I write every fix, give each one an owner and a date, and check every Monday that it happened. You pay the 15% only on recovery I can show against your locked baseline. The 15% on that month's measured recovery is paid monthly, and it stops at day 90.",
    ctaLabel: "Get my free Leakage Map",
    ctaHref: "#final-cta-section",
    bonuses: [
      "Every fix written for you: deposit policy, rebooking script, provider schedule change, word for word",
      "Fix queue: every leak becomes a scheduled fix with a named owner on your team and a date",
      "Weekly Monday 9am numbers against baseline: what moved, what didn't, which location skipped",
      "Locked baseline by location, provider, and day of week",
      "That month's recovered-revenue statement, with the 15% on that month's measured recovery paid monthly",
      "Data room built as I go: fix log, SOPs, baseline, recovery statements",
    ],
    guarantees: [
      {
        title: "The $50K Floor",
        body: "If the locked baseline doesn't surface at least $50,000 per location in year-one recoverable revenue within the first 30 days, I refund the full $7,500 base and part ways.",
      },
      {
        title: "The Zero-Movement Clause",
        body: "The 15% applies only to measured recovery above your locked baseline, shown in your own booking data. It is paid monthly on that month's measured recovery, and it stops at day 90. If the number doesn't move, you owe nothing beyond the base.",
      },
    ],
    highlighted: true,
  },
  {
    stepLabel: "Step 3 of 3",
    name: "The Operator's Desk",
    priceLabel: "$3,500",
    priceSublabel: "per month, group-wide. Available only after the Engine.",
    body: "The Engine ends. The cadence shouldn't. The Desk keeps the Monday numbers coming so recovered revenue doesn't slip back.",
    ctaLabel: "Talk to Jim about the Desk",
    ctaHref: DESK_CALL,
    bonuses: [
      "Weekly numbers against baseline, every Monday by 9am",
      "Monthly 60-minute operating review with Jim",
      "Quarterly exit-readiness refresh",
      "Direct Slack channel, one-business-day response",
    ],
    guarantees: [],
    highlighted: false,
  },
];

export default function EarlyAdopterSection() {
  const { ref, inView } = useRevealAnimation<HTMLElement>({ threshold: 0.15 });
  const { hasInteracted, result } = useCalculator();

  const showAsk =
    hasInteracted && result.recoveryAnnual.low > 0 && result.recoveryAnnual.high > 0;

  return (
    <section
      ref={ref}
      id="early-adopter-section"
      className="relative py-20 md:py-28 lg:py-36 section-gradient-alt overflow-hidden"
    >
      <div className="container relative z-10">
        <div
          className={`max-w-3xl mx-auto text-center mb-14 md:mb-18 transition-all duration-[var(--duration-reveal)] ${
            inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <p className="section-label">THE OFFER</p>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-foreground leading-[1.05] mb-0">
            One free look. One 90-day engine. One standing desk.
          </h2>
        </div>

        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-6 mb-8">
          {steps.map((step, i) => (
            <div
              key={step.stepLabel}
              className={`transition-all duration-[var(--duration-reveal)] ${
                inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
              }`}
              style={{ transitionDelay: `${150 + i * 150}ms` }}
            >
              <StepCard step={step} />
            </div>
          ))}
        </div>

        <div
          className={`max-w-3xl mx-auto mb-8 transition-all duration-[var(--duration-reveal)] delay-200 ${
            inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="rounded-xl border border-border/60 bg-white/70 p-6 sm:p-7">
            <h3 className="font-semibold text-foreground text-base mb-2">What measured recovery means</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{MEASURED_RECOVERY_ON_CARD}</p>
            {showAsk && (
              <p className="text-sm text-foreground leading-relaxed mt-4">
                From the numbers you entered, the first look is about{" "}
                {formatCurrencyCompact(result.recoveryAnnual.low)} to{" "}
                {formatCurrencyCompact(result.recoveryAnnual.high)} a year. The Engine costs $7,500 plus 15% of what I can show came back, measured against your locked baseline. The 15% on that month's measured recovery is paid monthly, and it stops at day 90.
              </p>
            )}
          </div>
        </div>

        <div
          className={`max-w-2xl mx-auto text-center mb-12 transition-all duration-[var(--duration-reveal)] delay-200 ${
            inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <p className="text-sm text-muted-foreground leading-relaxed">
            Software charges you for dashboards. I charge a base to run the system and a percentage of what actually moves. If the number doesn't move, the percentage is zero.
          </p>
        </div>

        <div
          className={`text-center transition-all duration-[var(--duration-reveal)] delay-300 ${
            inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <MagneticButton className="inline-block">
            <a href="#final-cta-section">
              <Button
                className="rounded-full px-10 py-7 h-auto text-lg font-semibold bg-primary text-primary-foreground hover:bg-[#00BF99] shadow-xl shadow-primary/30 btn-primary-pill"
                onClick={() => trackCTAClick("Get my free Leakage Map", "Early Adopter", "primary")}
              >
                Get my free Leakage Map
                <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </a>
          </MagneticButton>
          <p className="text-sm text-muted-foreground mt-4">
            Start with the free Map. No call required. 48-hour turnaround.
          </p>
        </div>
      </div>
    </section>
  );
}

function StepCard({ step }: { step: Step }) {
  const base = "relative rounded-2xl border p-7 sm:p-8 flex flex-col h-full interactive-card ";
  const visual = step.highlighted
    ? "bg-white border-primary/60 shadow-xl shadow-primary/10 md:scale-[1.03]"
    : "bg-white/80 border-border/60 shadow-sm";

  const external = step.ctaHref.startsWith("http");

  const cardContent = (
    <>
      <div className="mb-5">
        <p
          className={`text-xs font-semibold uppercase tracking-wider mb-3 ${
            step.highlighted ? "text-primary" : "text-muted-foreground"
          }`}
        >
          {step.stepLabel}
        </p>
        <p className="font-display text-4xl sm:text-5xl text-foreground leading-none">
          {step.priceLabel}
        </p>
        <p className="text-sm text-muted-foreground mt-1.5">{step.priceSublabel}</p>
      </div>

      <h3 className="font-semibold text-foreground text-base mb-3 leading-snug">{step.name}</h3>

      <p className="text-sm text-muted-foreground mb-5 leading-relaxed">{step.body}</p>

      <div className="mb-6 flex-1">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
          What's included:
        </p>
        <ul className="space-y-1.5">
          {step.bonuses.map((bonus) => (
            <li key={bonus} className="flex items-start gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
              <span>{bonus}</span>
            </li>
          ))}
        </ul>
      </div>

      {step.guarantees.length > 0 && (
        <div className="mb-6 space-y-3 border-t border-border/70 pt-5">
          {step.guarantees.map((g) => (
            <div key={g.title}>
              <p className="text-sm font-semibold text-foreground mb-1">{g.title}</p>
              <p className="text-sm text-muted-foreground leading-relaxed">{g.body}</p>
            </div>
          ))}
        </div>
      )}

      <a
        href={step.ctaHref}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className="block"
      >
        <Button
          className={`w-full rounded-full py-5 h-auto text-sm font-semibold ${
            step.highlighted
              ? "bg-primary text-primary-foreground hover:bg-[#00BF99] shadow-lg shadow-primary/25 btn-primary-pill"
              : "bg-white border-2 border-border text-foreground hover:border-primary/40 hover:bg-primary/5"
          }`}
          onClick={() =>
            trackCTAClick(step.ctaLabel, `Early Adopter - ${step.name}`, step.highlighted ? "primary" : "secondary")
          }
        >
          {step.ctaLabel}
        </Button>
      </a>
    </>
  );

  if (step.highlighted) {
    return (
      <SpotlightCard className={`rounded-2xl ${base} ${visual}`} intensity={0.1} radius={420}>
        {cardContent}
      </SpotlightCard>
    );
  }

  return <div className={base + visual}>{cardContent}</div>;
}
