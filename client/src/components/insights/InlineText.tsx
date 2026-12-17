import { Link } from "wouter";
import type { Inline } from "@/content/insights/types";

export function InlineText({ nodes }: { nodes: Inline[] }) {
  return (
    <>
      {nodes.map((node, index) => (
        <InlineNode key={index} node={node} />
      ))}
    </>
  );
}

function InlineNode({ node }: { node: Inline }) {
  if (node.type === "text") return <>{node.text}</>;
  if (node.type === "strong") {
    return (
      <strong className="font-semibold text-foreground">
        <InlineText nodes={node.children} />
      </strong>
    );
  }
  if (node.type === "em") {
    return (
      <em>
        <InlineText nodes={node.children} />
      </em>
    );
  }
  if (node.type === "code") {
    return (
      <code className="rounded bg-muted px-1 py-0.5 text-[0.9em] text-foreground">{node.text}</code>
    );
  }

  const className =
    "underline decoration-primary/50 underline-offset-4 hover:decoration-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-sm";
  if (node.href.startsWith("/")) {
    return (
      <Link href={node.href} className={className}>
        <InlineText nodes={node.children} />
      </Link>
    );
  }
  const external = node.href.startsWith("http");
  return (
    <a
      href={node.href}
      className={className}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      <InlineText nodes={node.children} />
    </a>
  );
}
