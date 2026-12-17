/**
 * Block model for Insights posts.
 * Markdown is parsed at build time into these blocks so articles can
 * render callouts and charts in React during both client render and prerender.
 */

export type Inline =
  | { type: "text"; text: string }
  | { type: "strong"; children: Inline[] }
  | { type: "em"; children: Inline[] }
  | { type: "code"; text: string }
  | { type: "link"; href: string; children: Inline[] };

export interface HeadingBlock {
  type: "heading";
  level: 2 | 3 | 4;
  id: string;
  text: string;
  inlines: Inline[];
}

export interface ParagraphBlock {
  type: "paragraph";
  inlines: Inline[];
}

export interface ListBlock {
  type: "list";
  ordered: boolean;
  items: Inline[][];
}

export interface QuoteBlock {
  type: "quote";
  inlines: Inline[];
}

export interface CalloutBlock {
  type: "callout";
  kicker?: string;
  stat?: string;
  title: string;
  body: Inline[];
}

export interface ChartPoint {
  label: string;
  value: number;
  detail: string;
}

export interface ChartBlock {
  type: "chart";
  chartType: string;
  title: string;
  caption: string;
  points: ChartPoint[];
}

export interface ChecklistBlock {
  type: "checklist";
  items: Inline[][];
}

export interface CodeBlock {
  type: "code";
  language: string;
  code: string;
}

export interface RuleBlock {
  type: "rule";
}

export type InsightBlock =
  | HeadingBlock
  | ParagraphBlock
  | ListBlock
  | QuoteBlock
  | CalloutBlock
  | ChartBlock
  | ChecklistBlock
  | CodeBlock
  | RuleBlock;

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface InsightPost {
  slug: string;
  title: string;
  description: string;
  date: string;
  category: string;
  author: string;
  featured: boolean;
  excerpt: string;
  readTime: string;
  blocks: InsightBlock[];
  toc: TocItem[];
}
