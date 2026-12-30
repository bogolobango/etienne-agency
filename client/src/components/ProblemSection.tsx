/**
 * Execution Gap Section — "Finding the leaks was never the hard part."
 *
 * Three comparison charts visualize each leak against published industry
 * benchmarks. Static stat cards are table stakes; charts signal we
 * actually handle data.
 */

import type { ReactNode } from "react";
import { BarChart, Bar, XAxis, YAxis, Cell, ResponsiveContainer, LabelList } from "recharts";
import { formatCurrencyCompact } from "@shared/leakage";
import { useCalculator } from "@/context/CalculatorContext";
import CountUp from "@/components/CountUp";
import { useRevealAnimation } from "@/hooks/useRevealAnimation";

const SOURCE_2026_PDF =
  "https://cdn.sanity.io/files/10yku790/production/50fdebad6656fc2eeb71ebcb4239916b03ed1906.pdf";
const SOURCE_CANCELLATION_GUIDELINE =
  "https://www.zenoti.com/thecheckin/medspa-cancellation-rate";
const SOURCE_2025_REBOOKING =
  "https://zenoti.com/thecheckin/beauty-wellness-industry-statistics-2025";

const sourceLinkClass = "underline underline-offset-2 hover:text-foreground";

interface ComparisonStat {
  label: string;
  /** Median (or average, where Zenoti reports it that way). Hardcoded so the calculator model stays unchanged. */
  typical: number;
  /** Top-performer numeric value used for the bar. */
  topPerformer: number;
  /** Unit suffix, e.g. "%" */
  unit: string;
  /** Shown in place of typical + unit when the figure is not a plain number. */
  typicalDisplay?: string;
  /** Shown in place of topPerformer + unit, e.g. "under 10%". */
  topDisplay?: string;
  /** Y-axis label for the comparison bar. Defaults to "Top performer". */
  topLabel?: string;
  /** Optional red tint for the "typical" bar (bad number). */
  typicalIsBad: boolean;
  /** One-line description of why this gap matters. */
  description: ReactNode;
}

const stats: ComparisonStat[] = [
  {
    label: "Cancellation rate",
    typical: 14,
    topPerformer: 10,
    unit: "%",
    topDisplay: "under 10%",
    topLabel: "Zenoti guideline",
    typicalIsBad: true,
    description: (
      <>
        Medspas cancelled 14% of appointments in 2025, and the medspa no-show rate was 4%.{" "}
        <a
          href={SOURCE_CANCELLATION_GUIDELINE}
          target="_blank"
          rel="noopener noreferrer"
          className={sourceLinkClass}
        >
          Zenoti's guideline calls under 10% top-performing
        </a>
        . First rebooks cancel more often: 37%, in Zenoti's analysis of locations with rebooking rates above 30%.
      </>
    ),
  },
  {
    label: "Staff utilization",
    typical: 38,
    topPerformer: 80,
    unit: "%",
    typicalIsBad: false,
    description:
      "The median medspa used 38% of provider time in 2025. Medspas at the 90th percentile used 80% of provider time. That is the widest spread of any vertical Zenoti tracks.",
  },
  {
    label: "Rebooked within 24 hours",
    typical: 40,
    topPerformer: 69,
    unit: "%",
    typicalIsBad: false,
    description:
      "The typical medspa rebooked 40% of clients within 24 hours in 2024. Top earners rebooked 69%.",
  },
];

export default function ProblemSection() {
  const { ref, inView } = useRevealAnimation<HTMLElement>({ threshold: 0.2 });
  const { hasInteracted, result, locations } = useCalculator();

  return (
    <section ref={ref} id="problem-section" className="relative py-20 md:py-28 lg:py-36 section-gradient-alt overflow-hidden">
      <div className="container relative z-10">
        <div
          className={`max-w-3xl mx-auto text-center mb-12 md:mb-16 transition-all duration-[var(--duration-reveal)] ${
            inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <p className="section-label">THE EXECUTION GAP</p>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl text-foreground leading-[1.1] mb-6">
            Finding the leaks was never the hard part. Fixing them, and proving they stay fixed, is.
          </h2>
        </div>

        <div
          className={`max-w-3xl mx-auto mb-16 transition-all duration-[var(--duration-reveal)] delay-100 ${
            inView ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="space-y-5 text-base sm:text-lg text-muted-foreground leading-relaxed">
            <p>
              No-shows at one location. A provider whose Tuesdays are half empty. Rebooking that died when a front desk lead left. The problem isn't awareness.
            </p>
            <p>
              The problem is that nobody owns the fix. The deposit policy never gets written. The rebooking script never gets enforced. The number never gets checked the following Monday, so nobody knows if the fix worked, and by next quarter the leak is back and bigger.
            </p>
            <p className="font-semibold text-foreground">
              Your booking software can't fix that. Another analysis can't fix that. A weekly cadence with a locked baseline, a named owner for every fix, and someone outside your building checking the numbers every Monday morning: that fixes it.
            </p>
          </div>
        </div>

        <div className="max-w-5xl mx-auto mb-8 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            The three leaks we close first
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {stats.map((s, i) => (
            <ComparisonCard
              key={s.label}
              stat={s}
              visible={inView}
              delayMs={300 + i * 120}
            />
          ))}
        </div>

        {/* Personalized projection line — only shown if the visitor has actually
            touched the hero calculator. Otherwise we don't fabricate a number. */}
        {hasInteracted && result.totalAnnualGap > 0 && (
          <div className="max-w-3xl mx-auto mt-10 text-center">
            <div className="inline-flex items-center gap-3 px-5 py-3 rounded-full border border-primary/30 bg-primary/[0.04]">
              <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
              <p className="text-sm sm:text-base text-foreground">
                For a {locations}-location group like yours, we project roughly{" "}
                <CountUp
                  value={result.totalAnnualGap}
                  format={(n) => formatCurrencyCompact(n)}
                  className="font-display text-lg sm:text-xl text-primary font-semibold"
                />
                <span className="text-muted-foreground"> /year of addressable leakage.</span>
              </p>
            </div>
          </div>
        )}

        <p className="text-center text-xs text-muted-foreground/60 italic mt-8 max-w-2xl mx-auto">
          Source: Zenoti Beauty and Wellness Benchmark Reports. Cancellation, no-show and utilization figures are 2025 data (2026 Medspa Edition). Rebooking figures are 2024 data (2025 report). For utilization, typical means the median business. For rebooking, typical means the Zenoti 2024 average medspa. The 2026 report figures are per-metric percentiles. Top earners (top 10% by revenue per location) applies only to the 2025 report 69% rebooking figure. Sources:{" "}
          <a
            href={SOURCE_2026_PDF}
            target="_blank"
            rel="noopener noreferrer"
            className={sourceLinkClass}
          >
            Zenoti 2026 medspa benchmark report
          </a>
          {", "}
          <a
            href={SOURCE_CANCELLATION_GUIDELINE}
            target="_blank"
            rel="noopener noreferrer"
            className={sourceLinkClass}
          >
            Zenoti medspa cancellation rate guideline
          </a>
          {", "}
          <a
            href={SOURCE_2025_REBOOKING}
            target="_blank"
            rel="noopener noreferrer"
            className={sourceLinkClass}
          >
            Zenoti 2025 beauty and wellness industry statistics
          </a>
          .
        </p>
      </div>
    </section>
  );
}

interface ComparisonCardProps {
  stat: ComparisonStat;
  visible: boolean;
  delayMs: number;
}

function ComparisonCard({ stat, visible, delayMs }: ComparisonCardProps) {
  // Build the two-row dataset; bar color is keyed off the row type.
  const data = [
    { kind: "typical", label: "Typical", value: stat.typical },
    { kind: "top", label: stat.topLabel ?? "Top performer", value: stat.topPerformer },
  ];

  const typicalColor = stat.typicalIsBad ? "#FF6B6B" : "#8B92A8";
  const topColor = "#00D4AA";
  const domainMax = Math.max(stat.typical, stat.topPerformer) * 1.25;

  return (
    <div
      className={`stat-card !p-6 flex flex-col gap-4 transition-all duration-500 ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
      }`}
      style={{ transitionDelay: `${delayMs}ms` }}
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
          {stat.label}
        </p>
        <p className="font-display text-2xl sm:text-3xl text-foreground leading-tight">
          <span className={stat.typicalIsBad ? "text-[#FF6B6B]" : "text-foreground"}>
            {stat.typicalDisplay ?? `${stat.typical}${stat.unit}`}
          </span>
          <span className="text-muted-foreground/50 text-lg sm:text-xl mx-2">vs</span>
          <span className="text-primary">
            {stat.topDisplay ?? `${stat.topPerformer}${stat.unit}`}
          </span>
        </p>
      </div>

      <div className="h-[88px] -ml-1 -mr-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 2, right: 72, bottom: 2, left: 0 }}
            barCategoryGap={10}
          >
            <XAxis type="number" domain={[0, domainMax]} hide />
            <YAxis
              type="category"
              dataKey="label"
              width={100}
              tick={{ fill: "#4A5568", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <Bar dataKey="value" radius={[0, 4, 4, 0]} isAnimationActive={false}>
              {data.map((row) => (
                <Cell
                  key={row.kind}
                  fill={row.kind === "typical" ? typicalColor : topColor}
                />
              ))}
              <LabelList
                dataKey="value"
                content={(props) => {
                  const { x = 0, y = 0, width = 0, height = 0, value } = props as {
                    x?: number;
                    y?: number;
                    width?: number;
                    height?: number;
                    value?: number;
                  };
                  const text =
                    stat.topDisplay && value === stat.topPerformer
                      ? stat.topDisplay
                      : stat.typicalDisplay && value === stat.typical
                        ? stat.typicalDisplay
                        : `${value}${stat.unit}`;
                  return (
                    <text
                      x={Number(x) + Number(width) + 6}
                      y={Number(y) + Number(height) / 2}
                      fill="#0A0F1C"
                      fontSize={12}
                      fontWeight={600}
                      dominantBaseline="middle"
                    >
                      {text}
                    </text>
                  );
                }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="text-sm text-muted-foreground leading-relaxed">
        {stat.description}
      </p>
    </div>
  );
}
