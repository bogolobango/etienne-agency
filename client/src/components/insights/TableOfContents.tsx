import type { TocItem } from "@/content/insights/types";

export function TableOfContents({
  items,
  activeId,
  showLabel = true,
  dense = false,
}: {
  items: TocItem[];
  activeId: string;
  showLabel?: boolean;
  dense?: boolean;
}) {
  if (items.length === 0) return null;

  return (
    <nav aria-label="Table of contents">
      {showLabel ? (
        <p className="px-3 text-xs font-semibold uppercase tracking-[0.1em] text-highlight-teal">
          On this page
        </p>
      ) : null}
      <ol className={showLabel ? "mt-2 space-y-0.5" : "space-y-0.5"}>
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={active ? "true" : undefined}
                className={`flex items-center border-l-2 text-sm leading-snug transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                  dense ? "min-h-8 py-1" : "min-h-11 py-1.5"
                } ${item.level === 3 ? "pl-6" : "pl-3"} ${
                  active
                    ? "border-primary font-semibold text-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.text}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
