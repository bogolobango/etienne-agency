import { CALENDLY_URL } from "@/const";
import { trackCTAClick } from "@/lib/analytics";

export function walkthroughUrl(placement: "article" | "sidebar"): string {
  const url = new URL(CALENDLY_URL);
  url.searchParams.set("utm_source", "site");
  url.searchParams.set("utm_medium", "insights");
  url.searchParams.set("utm_campaign", "twenty_minute_call");
  url.searchParams.set("utm_content", placement);
  return url.toString();
}

const CTA_HEADING = "Book a 20-minute walkthrough";
const CTA_BODY =
  "I'll check your booking and follow-up across your locations against these five leaks and show you what I'd fix. The call is free. Fixes are paid.";
const CTA_TEXT = "Book the 20-minute call";

export function AuditCallCta({ placement }: { placement: "article" | "sidebar" }) {
  const compact = placement === "sidebar";
  return (
    <div
      className={
        compact
          ? "shrink-0 rounded-2xl border border-border bg-card p-3 shadow-sm"
          : "not-prose mt-10 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8"
      }
    >
      <p className={compact ? "section-label mb-1" : "section-label mb-2"}>Walkthrough</p>
      <p
        className={
          compact
            ? "font-display text-xl leading-tight text-foreground"
            : "font-display text-3xl leading-tight text-foreground"
        }
      >
        {CTA_HEADING}
      </p>
      <p
        className={
          compact
            ? "mt-2 text-sm leading-snug text-muted-foreground"
            : "mt-3 text-sm leading-relaxed text-muted-foreground"
        }
      >
        {CTA_BODY}
      </p>
      <a
        href={walkthroughUrl(placement)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() =>
          trackCTAClick(
            CTA_TEXT,
            compact ? "Insights sidebar" : "Insights article",
            "primary"
          )
        }
        className={`flex min-h-11 items-center justify-center rounded-full bg-primary px-3 py-2 text-center text-[13px] font-semibold leading-snug text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
          compact ? "mt-2 w-full" : "mt-4 w-full text-sm sm:w-auto sm:px-6"
        }`}
      >
        {CTA_TEXT}
      </a>
    </div>
  );
}
