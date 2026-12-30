import { useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { usePageView } from "@/hooks/usePageView";
import { useScrollTracking } from "@/hooks/useScrollTracking";
import { useSEO } from "@/hooks/useSEO";
import { trackEvent, type AnalyticsEvent } from "@/lib/analytics";
import { CALENDLY_URL } from "@/const";

export type Period = "week" | "month" | "quarter" | "year";
export type NoShowInputs = {
  appointments: string; no_shows: string; avg_ticket: string;
  late_cancels: string; fees_collected: string; period: Period;
};
export const EMPTY_INPUTS: NoShowInputs = {
  appointments: "", no_shows: "", avg_ticket: "", late_cancels: "", fees_collected: "", period: "month",
};

export const FAQS = [
  { q: "What is a no-show rate?", a: "It is the share of booked appointments where the client did not show up and did not cancel. Divide no-shows by appointments booked, then multiply by 100." },
  { q: "What is the no-show rate formula?", a: "No-shows divided by appointments booked, times 100. Use the same date range for both." },
  { q: "Should late cancellations count as no-shows?", a: 'Count them separately. Both leave an empty chair, but they have different fixes. The calculator adds them together only in the "empty chair" line.' },
  { q: "Does a no-show fee cover the loss?", a: "Enter what you actually collected, not what your policy says you charge. The calculator shows how much of the missed revenue those fees covered." },
  { q: "Are the numbers I enter stored?", a: "No. The math runs in your browser. The numbers you enter are not saved or sent anywhere." },
] as const;

export const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((faq) => ({ "@type": "Question", name: faq.q, acceptedAnswer: { "@type": "Answer", text: faq.a } })),
};

const INPUT_CLASS = "w-full px-4 py-3 rounded-lg border border-border bg-background text-base text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-colors";
const FIELDS = [
  ["appointments", "Appointments booked", "Total appointments on the books for the period you pick, including the ones that did not show."],
  ["no_shows", "No-shows", "Appointments where the client did not arrive and did not cancel."],
  ["avg_ticket", "Average ticket ($)", "Your average service revenue per completed appointment."],
  ["late_cancels", "Late cancellations not refilled (optional)", "Cancellations inside your policy window that you could not rebook."],
  ["fees_collected", "No-show and late fees collected ($, optional)", "What you actually charged and collected for those missed visits."],
] as const;

function parseWhole(raw: string): number | null {
  const t = raw.trim();
  return /^\d+$/.test(t) ? Number(t) : null;
}
function parseAmount(raw: string): number | null {
  const t = raw.trim();
  if (t === "" || !/^\d+(\.\d+)?$/.test(t)) return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

export function canCalculate(inputs: NoShowInputs): boolean {
  const appointments = parseWhole(inputs.appointments);
  const noShows = parseWhole(inputs.no_shows);
  const avgTicket = parseAmount(inputs.avg_ticket);
  if (appointments === null || appointments <= 0) return false;
  if (noShows === null || noShows > appointments) return false;
  if (avgTicket === null || avgTicket <= 0) return false;
  if (inputs.late_cancels.trim() !== "") {
    const late = parseWhole(inputs.late_cancels);
    if (late === null || appointments < noShows + late) return false;
  }
  if (inputs.fees_collected.trim() !== "") {
    const fees = parseAmount(inputs.fees_collected);
    if (fees === null || fees < 0) return false;
  }
  return true;
}

export function roundRatePercent(ratio: number): number { return Math.round(ratio * 1000) / 10; }
export function roundDollars(amount: number): number { return Math.round(amount); }
export function formatDollars(amount: number): string { return roundDollars(amount).toLocaleString("en-US"); }
export function toMonthly(amount: number, period: Period): number {
  if (period === "week") return (amount * 52) / 12;
  if (period === "month") return amount;
  if (period === "quarter") return amount / 3;
  return amount / 12;
}
export function toAnnual(amount: number, period: Period): number {
  return amount * { week: 52, month: 12, quarter: 4, year: 1 }[period];
}

export type NoShowResult = {
  no_show_rate: number; missed_rate: number; missed_total: number;
  gross_missed_revenue: number; net_missed_revenue: number; fee_recovery_share: number | null;
  fees_collected: number; late_cancels_entered: boolean; fees_entered: boolean;
  gross_missed_revenue_monthly: number; gross_missed_revenue_annual: number; net_missed_revenue_annual: number;
};

export function computeNoShow(inputs: NoShowInputs): NoShowResult | null {
  if (!canCalculate(inputs)) return null;
  const appointments = parseWhole(inputs.appointments) as number;
  const noShows = parseWhole(inputs.no_shows) as number;
  const avgTicket = parseAmount(inputs.avg_ticket) as number;
  const lateEntered = inputs.late_cancels.trim() !== "";
  const feesEntered = inputs.fees_collected.trim() !== "";
  const lateCancels = lateEntered ? (parseWhole(inputs.late_cancels) as number) : 0;
  const fees = feesEntered ? (parseAmount(inputs.fees_collected) as number) : 0;
  const missedTotal = noShows + lateCancels;
  const gross = missedTotal * avgTicket;
  const net = Math.max(0, gross - fees);
  return {
    no_show_rate: noShows / appointments,
    missed_rate: missedTotal / appointments,
    missed_total: missedTotal,
    gross_missed_revenue: gross,
    net_missed_revenue: net,
    fee_recovery_share: feesEntered && gross > 0 ? Math.min(fees / gross, 1) : null,
    fees_collected: fees,
    late_cancels_entered: lateEntered,
    fees_entered: feesEntered,
    gross_missed_revenue_monthly: toMonthly(gross, inputs.period),
    gross_missed_revenue_annual: toAnnual(gross, inputs.period),
    net_missed_revenue_annual: toAnnual(net, inputs.period),
  };
}

export default function NoShowCalculator() {
  usePageView("No-show calculator");
  useScrollTracking("No-show calculator");
  useSEO("/tools/no-show-calculator");
  const [inputs, setInputs] = useState<NoShowInputs>(EMPTY_INPUTS);
  const [result, setResult] = useState<NoShowResult | null>(null);
  const ready = canCalculate(inputs);
  const setField = (key: keyof NoShowInputs, value: string) => {
    setInputs((prev) => ({ ...prev, [key]: value }));
    setResult(null);
  };

  function handleCalculate() {
    const next = computeNoShow(inputs);
    if (!next) return;
    trackEvent("no_show_calculator_calculate" as AnalyticsEvent);
    setResult(next);
  }

  return (
    <div id="main-content" className="min-h-screen">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }} />
      <Header />
      <section className="pt-32 pb-12 sm:pt-36 sm:pb-16 md:pt-44 md:pb-20 section-gradient-alt">
        <div className="container"><div className="max-w-3xl mx-auto">
          <h1 className="font-display text-4xl sm:text-5xl text-foreground leading-[1.1] mb-6">No-show rate and cost calculator for salons and med spas</h1>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed mb-4">No-shows cost money. This puts a number on yours.</p>
          <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">Put in your own figures from your booking system. The calculator shows your no-show rate and what those empty chairs cost you. The numbers you enter are not saved or sent anywhere. The math runs in your browser.</p>
        </div></div>
      </section>
      <section className="relative py-16 md:py-24 section-gradient-alt overflow-hidden">
        <div className="container relative z-10"><div className="max-w-2xl mx-auto"><div className="form-container p-8 sm:p-10"><div className="space-y-6">
          {FIELDS.map(([id, label, helper]) => (
            <div key={id}>
              <label htmlFor={id} className="block text-sm font-medium text-foreground mb-2">{label}</label>
              <input id={id} type="text" inputMode="decimal" autoComplete="off" value={inputs[id]} onChange={(e) => setField(id, e.target.value)} className={INPUT_CLASS} />
              <p className="text-xs text-muted-foreground mt-1">{helper}</p>
            </div>
          ))}
          <div>
            <label htmlFor="period" className="block text-sm font-medium text-foreground mb-2">Period these numbers cover</label>
            <select id="period" value={inputs.period} onChange={(e) => setField("period", e.target.value)} className={INPUT_CLASS}>
              <option value="week">One week</option>
              <option value="month">One month</option>
              <option value="quarter">One quarter</option>
              <option value="year">One year</option>
            </select>
          </div>
          <Button type="button" disabled={!ready} onClick={handleCalculate} className="w-full rounded-full py-6 h-auto text-base font-semibold bg-primary text-primary-foreground hover:bg-[#00BF99] shadow-lg shadow-primary/25 btn-primary-pill">Calculate</Button>
        </div></div></div></div>
      </section>
      {result && (
        <section id="results" className="relative py-16 md:py-24 section-gradient-alt overflow-hidden">
          <div className="container relative z-10"><div className="max-w-3xl mx-auto space-y-4">
            <p className="text-lg text-foreground">Your no-show rate is {roundRatePercent(result.no_show_rate).toFixed(1)}%.</p>
            {result.late_cancels_entered && <p className="text-lg text-foreground">Counting unfilled late cancellations, {roundRatePercent(result.missed_rate).toFixed(1)}% of your booked appointments ended with an empty chair.</p>}
            <p className="text-lg text-foreground">Those missed visits are worth about ${formatDollars(result.gross_missed_revenue_monthly)} a month, or ${formatDollars(result.gross_missed_revenue_annual)} a year, at your average ticket.</p>
            {result.fees_entered && result.fee_recovery_share !== null && <p className="text-lg text-foreground">You collected ${formatDollars(result.fees_collected)} in fees for the period, which covers {roundRatePercent(result.fee_recovery_share).toFixed(1)}% of that. The rest, about ${formatDollars(result.net_missed_revenue_annual)} a year, is gone.</p>}
            <p className="text-lg text-foreground">That is your number, built from your data. No averages, no guesses.</p>
            <p className="text-sm text-muted-foreground">This counts only the service revenue on the missed visits. It does not include retail, rebooking, or the provider time you paid for anyway.</p>
            <div className="pt-8 text-center">
              <h2 className="font-display text-3xl sm:text-4xl text-foreground mb-4">Want to see where the empty chairs come from?</h2>
              <p className="text-muted-foreground text-lg mb-6">The calculator shows what no-shows cost. It does not show why they happen at each location. I look at that on a 20-minute walkthrough call.</p>
              <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">
                <Button className="rounded-full px-10 py-7 h-auto text-lg font-semibold bg-primary text-primary-foreground hover:bg-[#00BF99] shadow-xl shadow-primary/30 btn-primary-pill">Book a 20-minute walkthrough</Button>
              </a>
            </div>
          </div></div>
        </section>
      )}
      <section className="relative py-16 md:py-24 overflow-hidden">
        <div className="container relative z-10"><div className="max-w-3xl mx-auto space-y-10">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl text-foreground mb-4">How to calculate a no-show rate</h2>
            <p className="text-muted-foreground leading-relaxed mb-3">Divide no-shows by total booked appointments for the same period. Multiply by 100.</p>
            <p className="text-foreground leading-relaxed mb-3">No-show rate = no-shows / appointments booked x 100</p>
            <p className="text-muted-foreground leading-relaxed">Use the same window for both numbers. A month of no-shows against a week of bookings gives you a wrong answer.</p>
          </div>
          <div>
            <h2 className="font-display text-2xl sm:text-3xl text-foreground mb-4">What counts as a no-show</h2>
            <p className="text-muted-foreground leading-relaxed">A no-show is a client who did not arrive and did not cancel. A late cancellation is different. The client told you, but too late to rebook the slot. Both leave a chair empty. This calculator lets you count them separately so you can see each one.</p>
          </div>
          <div>
            <h2 className="font-display text-2xl sm:text-3xl text-foreground mb-4">Why the cost matters more than the rate</h2>
            <p className="text-muted-foreground leading-relaxed">A rate tells you how often. The cost tells you how much. A small rate on high-ticket services can cost more than a bigger rate on quick ones. Run the calculator once per service line if your tickets vary a lot.</p>
          </div>
          <div>
            <h2 className="font-display text-2xl sm:text-3xl text-foreground mb-4">Where to find your numbers</h2>
            <p className="text-muted-foreground leading-relaxed">Your booking system's appointment report usually shows booked appointments, no-shows, and late cancellations. Pull them for one location and one period. Your average ticket is usually on the sales summary.</p>
          </div>
          <div className="space-y-3">
            {FAQS.map((faq) => (
              <details key={faq.q} className="group border border-border/60 rounded-xl px-5 bg-white/60 open:bg-white open:shadow-sm">
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-4 text-left text-base font-semibold text-foreground [&::-webkit-details-marker]:hidden"><span>{faq.q}</span></summary>
                <p className="text-sm text-muted-foreground leading-relaxed pb-4">{faq.a}</p>
              </details>
            ))}
          </div>
        </div></div>
      </section>
      <Footer />
    </div>
  );
}
