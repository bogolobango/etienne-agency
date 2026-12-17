import type { InsightBlock } from "@/content/insights/types";
import { InlineText } from "./InlineText";
import { InsightChart } from "./InsightChart";

export function InsightBlocks({ blocks }: { blocks: InsightBlock[] }) {
  return (
    <div className="insight-prose prose prose-neutral max-w-none prose-p:text-muted-foreground prose-headings:text-foreground prose-strong:text-foreground">
      {blocks.map((block, index) => (
        <Block key={index} block={block} />
      ))}
    </div>
  );
}

function Block({ block }: { block: InsightBlock }) {
  if (block.type === "heading") {
    const Tag = block.level === 2 ? "h2" : block.level === 3 ? "h3" : "h4";
    return (
      <Tag
        id={block.id}
        className={
          block.level === 2
            ? "scroll-mt-28 mt-12 mb-4 font-display text-3xl text-foreground"
            : "scroll-mt-28 mt-8 mb-3 font-sans text-xl font-semibold text-foreground"
        }
      >
        <InlineText nodes={block.inlines} />
      </Tag>
    );
  }

  if (block.type === "paragraph") {
    return (
      <p className="my-5 text-[1.0625rem] leading-relaxed text-muted-foreground">
        <InlineText nodes={block.inlines} />
      </p>
    );
  }

  if (block.type === "list") {
    const Tag = block.ordered ? "ol" : "ul";
    return (
      <Tag
        className={
          block.ordered
            ? "my-6 list-decimal space-y-2 pl-6 text-muted-foreground"
            : "my-6 list-disc space-y-2 pl-6 text-muted-foreground"
        }
      >
        {block.items.map((item, index) => (
          <li key={index} className="leading-relaxed">
            <InlineText nodes={item} />
          </li>
        ))}
      </Tag>
    );
  }

  if (block.type === "quote") {
    return (
      <blockquote className="my-6 border-l-2 border-primary pl-4 text-lg text-foreground">
        <InlineText nodes={block.inlines} />
      </blockquote>
    );
  }

  if (block.type === "callout") {
    return (
      <aside className="not-prose my-8 overflow-hidden rounded-2xl border border-border bg-card">
        <div className="h-1 bg-primary" aria-hidden="true" />
        <div className="px-5 py-5 sm:px-6">
          {block.kicker ? <p className="section-label mb-2">{block.kicker}</p> : null}
          {block.stat ? (
            <p className="font-display text-4xl leading-none text-foreground">{block.stat}</p>
          ) : null}
          <p className="mt-3 text-base font-semibold text-foreground">{block.title}</p>
          {block.body.length > 0 ? (
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              <InlineText nodes={block.body} />
            </p>
          ) : null}
        </div>
      </aside>
    );
  }

  if (block.type === "chart") return <InsightChart block={block} />;

  if (block.type === "checklist") {
    return (
      <ol className="not-prose my-8 space-y-3" aria-label="Self-audit checklist">
        {block.items.map((item, index) => (
          <li
            key={index}
            className="flex gap-3 rounded-xl border border-border bg-card px-4 py-3"
          >
            <span
              aria-hidden="true"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-semibold text-foreground"
            >
              {index + 1}
            </span>
            <span className="pt-0.5 text-base leading-relaxed text-foreground">
              <InlineText nodes={item} />
            </span>
          </li>
        ))}
      </ol>
    );
  }

  if (block.type === "code") {
    return (
      <pre className="not-prose my-6 overflow-x-auto rounded-xl bg-muted p-4 text-sm text-foreground">
        <code>{block.code}</code>
      </pre>
    );
  }

  return <hr className="my-10 border-border" />;
}
