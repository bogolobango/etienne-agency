import { CALENDLY_URL } from "@/const";
import { trackCTAClick } from "@/lib/analytics";

export function paidAuditUrl(placement: "article" | "sidebar"): string {
  const url = new URL(CALENDLY_URL);
  url.searchParams.set("utm_source", "site");
  url.searchParams.set("utm_medium", "insights");
  url.searchParams.set("utm_campaign", "paid_audit_call");
  url.searchParams.set("utm_content", placement);
  return url.toString();
}

const CTA_TEXT = "Book a paid 20-minute audit call";

export function AuditCallCta({ placement }: { placement: "article" | "sidebar" }) {
  const compact = placement === "sidebar";
  return (
    <div
      className={
        compact
          ? "shrink-0 rounded-2xl border border-border bg-card p-4 shadow-sm"
          : "not-prose mt-10 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8"
      }
    >
      <p className="section-label mb-2">Paid session</p>
      <p
        className={
          compact
            ? "font-display text-xl leading-tight text-foreground"
            : "font-display text-3xl leading-tight text-foreground"
        }
      >
        {compact ? "20-minute audit call" : CTA_TEXT}
      </p>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
        Jim walks these leaks against your locations. This call is paid.
      </p>
      <a
        href={paidAuditUrl(placement)}
        target="_blank"
        rel="noopener noreferrer"
        onClick={() =>
          trackCTAClick(
            CTA_TEXT,
            compact ? "Insights sidebar" : "Insights article",
            "primary"
          )
        }
        className={`mt-4 flex min-h-11 items-center justify-center rounded-full bg-primary px-3 py-2 text-center text-[13px] font-semibold leading-snug text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ${
          compact ? "w-full" : "w-full text-sm sm:w-auto sm:px-6"
        }`}
      >
        {CTA_TEXT}
      </a>
    </div>
  );
}
