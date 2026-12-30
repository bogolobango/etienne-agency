/**
 * EIP Revenue Leakage Model
 * Shared source of truth for BOTH the hero mini-calculator and the
 * full /calculator page. If you change a benchmark or a formula,
 * change it here so every surface updates consistently.
 *
 * Design goals (vs. the previous ad-hoc model):
 *   1. Every published figure is cited to a named industry source.
 *   2. Losses are computed against the cited comparison point, not top-decile,
 *      to avoid over-stating the addressable gap.
 *   3. No-show and utilization gaps are deduplicated (we take the
 *      larger of the two) because they overlap mechanically.
 *   4. Recovery is expressed as a RANGE, not a point estimate,
 *      and scaled conservatively (25-45% of total gap). That range is
 *      an Etienne assumption, not a published figure.
 *   5. Every input above the cited comparison point is counted as "excess";
 *      nothing below that point is claimed as recoverable.
 *
 * Benchmark sources
 * Zenoti Beauty and Wellness Benchmark Reports, medspa edition.
 *  - No-show rate: 4% (2025 data, 2026 Medspa Edition, page 20).
 *    This is the published medspa no-show rate, not a median.
 *  - Staff utilization median: 38%. Top 10% (90th percentile): 80%.
 *    Both are 2025 data.
 *  - Rebooked within 24 hours: 40% average medspa, top 10% 69%.
 *    Both are 2024 data (2025 report). The 40% figure is an average,
 *    not a median.
 * No-show loss is the share above that 4% published rate. The old 10% floor
 * was not a published no-show figure, so it is not used.
 * Rebooking dollars use half the ticket. That half-ticket value is an
 * Etienne assumption, not a published figure.
 */

export interface LeakageInput {
  /** Number of locations the operator runs */
  locations: number;
  /** Average monthly appointments PER location (completed + no-show) */
  monthlyApptsPerLocation: number;
  /** Average ticket price in USD */
  avgTicket: number;
  /** No-show rate (0-100). Defaults to the published 4% rate if omitted. */
  noShowPct?: number;
  /** Room/provider utilization (0-100). Defaults to industry median. */
  utilizationPct?: number;
  /** Rebooking rate (0-100). Defaults to the published 40% average if omitted. */
  rebookPct?: number;
}

// Industry comparison points. Sources cited at top of file.
export const BENCHMARKS = {
  noShow: {
    // Comparison point and default are the same published figure.
    // Excess below this is 0, so a 4% default cannot show a negative loss.
    floor: 4,     // Zenoti 2025 medspa no-show rate
    median: 4,    // Kept as the published 4% rate for existing callers
  },
  utilization: {
    median: 38,    // Zenoti 2025 medspa staff utilization, median business
    topDecile: 80, // Zenoti 2025, 90th percentile
  },
  rebooking: {
    median: 40,    // Zenoti 2024 average medspa, rebooked within 24 hours
    topTen: 69,    // Zenoti 2024, top 10% rebooked within 24 hours
  },
} as const;

/** Recovery coefficients. Expressed as a RANGE of the total gap. Etienne assumption. */
export const RECOVERY = {
  low: 0.25,
  expected: 0.35,
  high: 0.45,
} as const;

export interface LeakageBreakdown {
  totalMonthlyRevenue: number;
  /** Excess no-show loss (only the portion above the Zenoti 2025 medspa no-show rate). */
  noShowLoss: number;
  /** Utilization gap to industry median, valued at current ticket. */
  utilizationLoss: number;
  /** Rebooking gap to the published average, valued as repeat visits times half-ticket. */
  rebookingLoss: number;
  /**
   * Total monthly addressable gap.
   * NOTE: no-show and utilization losses overlap; we take MAX(noShow, util)
   * rather than summing, to avoid double-counting demand-side losses.
   */
  totalMonthlyGap: number;
  totalAnnualGap: number;
  /** Gap as a percentage of current monthly revenue. */
  gapAsPctOfRevenue: number;
  /** Monthly recovery estimate as a range. */
  recoveryMonthly: { low: number; expected: number; high: number };
  /** Annual recovery estimate as a range. */
  recoveryAnnual: { low: number; expected: number; high: number };
  /** Transparent notes about which losses applied or were dropped. */
  notes: string[];
  /** Breakdown meta: which demand-side loss was kept in the dedupe step. */
  demandLossSource: "no-show" | "utilization" | "none";
}

export function computeLeakage(input: LeakageInput): LeakageBreakdown {
  const {
    locations,
    monthlyApptsPerLocation,
    avgTicket,
  } = input;

  const noShowPct = input.noShowPct ?? BENCHMARKS.noShow.median;
  const utilizationPct = input.utilizationPct ?? BENCHMARKS.utilization.median;
  const rebookPct = input.rebookPct ?? BENCHMARKS.rebooking.median;

  const totalAppts = Math.max(0, locations * monthlyApptsPerLocation);
  const totalMonthlyRevenue = totalAppts * Math.max(0, avgTicket);
  const notes: string[] = [];

  // 1. Excess no-show loss
  // Only the share above the Zenoti 2025 medspa no-show rate counts. Math.max keeps
  // a rate at or below that published rate at zero, never negative.
  const excessNoShowPct = Math.max(0, noShowPct - BENCHMARKS.noShow.floor);
  const excessNoShowAppts = totalAppts * (excessNoShowPct / 100);
  const noShowLoss = Math.round(excessNoShowAppts * avgTicket);
  if (excessNoShowPct === 0) {
    notes.push(`No-show rate at or below the ${BENCHMARKS.noShow.floor}% Zenoti 2025 medspa no-show rate. No excess loss attributed.`);
  }

  // 2. Utilization gap to median
  // Gap is scaled by currentUtilization to compute the additional revenue
  // that would be generated if capacity utilization rose to the median.
  const utilGapToMedian = Math.max(0, BENCHMARKS.utilization.median - utilizationPct);
  const utilizationLoss = utilizationPct > 0
    ? Math.round(totalMonthlyRevenue * (utilGapToMedian / utilizationPct))
    : 0;
  if (utilGapToMedian === 0) {
    notes.push(`Utilization at or above the ${BENCHMARKS.utilization.median}% Zenoti 2025 medspa median. No utilization loss attributed.`);
  }

  // 3. Rebooking gap to the published average
  // Valued as missed repeat visits times half the ticket price.
  // The half-ticket value is an Etienne assumption, not a published figure.
  const rebookGapToAverage = Math.max(0, BENCHMARKS.rebooking.median - rebookPct);
  const missedRebookings = totalAppts * (rebookGapToAverage / 100);
  const rebookingLoss = Math.round(missedRebookings * avgTicket * 0.5);
  if (rebookGapToAverage === 0) {
    notes.push(`Rebooking at or above the ${BENCHMARKS.rebooking.median}% Zenoti 2024 average medspa for rebooking within 24 hours. No rebooking loss attributed.`);
  }

  // Dedupe demand-side losses
  // No-show and utilization losses overlap mechanically: a no-show IS
  // an un-utilized slot. Summing them would double-count. We keep the
  // LARGER of the two and drop the other, with a note explaining why.
  let deduplicatedDemandLoss: number;
  let demandLossSource: LeakageBreakdown["demandLossSource"];
  if (noShowLoss === 0 && utilizationLoss === 0) {
    deduplicatedDemandLoss = 0;
    demandLossSource = "none";
  } else if (noShowLoss >= utilizationLoss) {
    deduplicatedDemandLoss = noShowLoss;
    demandLossSource = "no-show";
    if (utilizationLoss > 0) {
      notes.push("No-show and utilization losses overlap; reporting no-show (the larger of the two) to avoid double-counting.");
    }
  } else {
    deduplicatedDemandLoss = utilizationLoss;
    demandLossSource = "utilization";
    if (noShowLoss > 0) {
      notes.push("No-show and utilization losses overlap; reporting utilization (the larger of the two) to avoid double-counting.");
    }
  }

  const totalMonthlyGap = deduplicatedDemandLoss + rebookingLoss;
  const totalAnnualGap = totalMonthlyGap * 12;

  const gapAsPctOfRevenue = totalMonthlyRevenue > 0
    ? (totalMonthlyGap / totalMonthlyRevenue) * 100
    : 0;

  const recoveryMonthly = {
    low: Math.round(totalMonthlyGap * RECOVERY.low),
    expected: Math.round(totalMonthlyGap * RECOVERY.expected),
    high: Math.round(totalMonthlyGap * RECOVERY.high),
  };
  const recoveryAnnual = {
    low: recoveryMonthly.low * 12,
    expected: recoveryMonthly.expected * 12,
    high: recoveryMonthly.high * 12,
  };

  return {
    totalMonthlyRevenue,
    noShowLoss,
    utilizationLoss,
    rebookingLoss,
    totalMonthlyGap,
    totalAnnualGap,
    gapAsPctOfRevenue,
    recoveryMonthly,
    recoveryAnnual,
    notes,
    demandLossSource,
  };
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

/** Short form for hero-sized numbers: "$1.2M" / "$84K". */
export function formatCurrencyCompact(value: number): string {
  if (value >= 1_000_000) {
    return `$${(value / 1_000_000).toFixed(value >= 10_000_000 ? 0 : 1)}M`;
  }
  if (value >= 1_000) {
    return `$${Math.round(value / 1_000)}K`;
  }
  return `$${Math.round(value)}`;
}
