import { Link } from "wouter";
import SpotlightCard from "@/components/SpotlightCard";
import { formatInsightDate } from "@/content/insights/format";
import type { InsightPost } from "@/content/insights/types";
import { trackNavigationClick } from "@/lib/analytics";

export function InsightCard({
  post,
  featured = false,
}: {
  post: InsightPost;
  featured?: boolean;
}) {
  const href = `/insights/${post.slug}`;
  return (
    <SpotlightCard className="stat-card h-full !p-0">
      <Link
        href={href}
        onClick={() =>
          trackNavigationClick(post.title, href, featured ? "insights_featured" : "insights_grid")
        }
        className="flex h-full flex-col rounded-2xl p-6 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-8"
      >
        {featured ? <div className="mb-5 h-0.5 w-12 bg-primary" aria-hidden="true" /> : null}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold uppercase tracking-[0.1em]">
          <p className="text-highlight-teal">{post.category}</p>
          {featured ? <p className="text-muted-foreground">Featured</p> : null}
        </div>
        <h2
          className={`text-balance font-display text-foreground ${
            featured ? "text-3xl sm:text-4xl" : "text-2xl"
          }`}
        >
          {post.title}
        </h2>
        <p className="mt-4 flex-1 text-base leading-relaxed text-muted-foreground">{post.excerpt}</p>
        <p className="mt-6 text-sm text-muted-foreground">
          <span className="text-highlight-teal">{post.readTime}</span>
          <span aria-hidden="true"> · </span>
          <span>{formatInsightDate(post.date)}</span>
        </p>
      </Link>
    </SpotlightCard>
  );
}
