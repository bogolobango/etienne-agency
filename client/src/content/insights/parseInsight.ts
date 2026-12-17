/**
 * Build-time parser for Insights markdown.
 * Supports the subset authors need: frontmatter, headings, paragraphs,
 * lists, quotes, and fenced callout, chart, and checklist blocks.
 */

import type {
  ChartBlock,
  HeadingBlock,
  Inline,
  InsightBlock,
  InsightPost,
  TocItem,
} from "./types";

export class InsightParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InsightParseError";
  }
}

export function slugifyHeading(text: string): string {
  const base = text
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base || "section";
}

export function inlineToText(nodes: Inline[]): string {
  return nodes
    .map((node) => {
      if (node.type === "text" || node.type === "code") return node.text;
      return inlineToText(node.children);
    })
    .join("");
}

export function buildToc(blocks: InsightBlock[]): TocItem[] {
  const items: TocItem[] = [];
  for (const block of blocks) {
    if (block.type === "heading" && (block.level === 2 || block.level === 3)) {
      items.push({ id: block.id, text: block.text, level: block.level });
    }
  }
  return items;
}

export function parseInsight(source: string, fallbackSlug: string): InsightPost {
  const normalized = source.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  if (!normalized.startsWith("---\n")) {
    throw new InsightParseError(`Missing frontmatter in ${fallbackSlug}`);
  }
  const end = normalized.indexOf("\n---\n", 3);
  if (end === -1) {
    throw new InsightParseError(`Unclosed frontmatter in ${fallbackSlug}`);
  }

  const fields = parseFrontmatter(normalized.slice(4, end), fallbackSlug);
  const body = normalized.slice(end + 5).replace(/^\n/, "");
  const slug = requireField(fields, "slug", fallbackSlug);
  if (slug !== fallbackSlug) {
    throw new InsightParseError(
      `Slug "${slug}" does not match filename "${fallbackSlug}"`
    );
  }

  const date = requireField(fields, "date", slug);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new InsightParseError(`Date must be YYYY-MM-DD in ${slug}`);
  }

  const blocks = parseBlocks(body, slug);
  const excerpt = fields.excerpt?.trim() || excerptFrom(blocks);

  return {
    slug,
    title: requireField(fields, "title", slug),
    description: requireField(fields, "description", slug),
    date,
    category: requireField(fields, "category", slug),
    author: requireField(fields, "author", slug),
    featured: fields.featured === "true",
    excerpt,
    readTime: readingTime(body),
    blocks,
    toc: buildToc(blocks),
  };
}

function parseFrontmatter(raw: string, slug: string): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const line of raw.split("\n")) {
    if (!line.trim()) continue;
    const match = /^([A-Za-z][A-Za-z0-9_]*):\s*(.*)$/.exec(line);
    if (!match) {
      throw new InsightParseError(`Bad frontmatter line in ${slug}: ${line}`);
    }
    fields[match[1]] = unquote(match[2]);
  }
  return fields;
}

function requireField(fields: Record<string, string>, key: string, slug: string): string {
  const value = fields[key]?.trim();
  if (!value) throw new InsightParseError(`Missing ${key} in ${slug}`);
  return value;
}

function unquote(value: string): string {
  const trimmed = value.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2)
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function readingTime(body: string): string {
  const stripped = body.replace(/```[a-z0-9_-]*/gi, " ").replace(/[#>*_`|[\]()]/g, " ");
  const words = stripped.split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 220));
  return `${minutes} min read`;
}

function excerptFrom(blocks: InsightBlock[]): string {
  const first = blocks.find((block) => block.type === "paragraph");
  if (!first || first.type !== "paragraph") return "";
  const text = inlineToText(first.inlines);
  if (text.length <= 180) return text;
  return `${text.slice(0, 177).trimEnd()}...`;
}

function parseBlocks(body: string, slug: string): InsightBlock[] {
  const lines = body.split("\n");
  const blocks: InsightBlock[] = [];
  const usedIds = new Map<string, number>();
  let index = 0;

  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      index += 1;
      continue;
    }

    if (line.startsWith("```")) {
      const parsed = parseFence(lines, index, slug);
      blocks.push(parsed.block);
      index = parsed.next;
      continue;
    }

    const heading = /^(#{1,4})\s+(.+)$/.exec(line);
    if (heading) {
      blocks.push(parseHeading(heading[1], heading[2], usedIds));
      index += 1;
      continue;
    }

    if (/^(-{3,}|\*{3})$/.test(line.trim())) {
      blocks.push({ type: "rule" });
      index += 1;
      continue;
    }

    if (line.startsWith(">")) {
      const parsed = consumeWhile(lines, index, (current) => current.startsWith(">"));
      const text = parsed.lines.map((item) => item.replace(/^>\s?/, "")).join(" ");
      blocks.push({ type: "quote", inlines: parseInline(text.trim()) });
      index = parsed.next;
      continue;
    }

    if (isListLine(line)) {
      const parsed = consumeWhile(lines, index, isListLine);
      blocks.push(parseList(parsed.lines));
      index = parsed.next;
      continue;
    }

    const parsed = consumeWhile(lines, index, (current) => {
      if (!current.trim()) return false;
      if (current.startsWith("```") || current.startsWith(">") || current.startsWith("#")) return false;
      if (/^(-{3,}|\*{3})$/.test(current.trim())) return false;
      if (isListLine(current)) return false;
      return true;
    });
    blocks.push({
      type: "paragraph",
      inlines: parseInline(parsed.lines.join(" ").trim()),
    });
    index = parsed.next;
  }

  return blocks;
}

function parseHeading(marks: string, raw: string, usedIds: Map<string, number>): HeadingBlock {
  const inlines = parseInline(raw.trim());
  const text = inlineToText(inlines);
  const base = slugifyHeading(text);
  const seen = usedIds.get(base) ?? 0;
  usedIds.set(base, seen + 1);
  const id = seen === 0 ? base : `${base}-${seen + 1}`;
  const level = Math.min(marks.length, 4);
  const normalized = level <= 2 ? 2 : level === 3 ? 3 : 4;
  return { type: "heading", level: normalized, id, text, inlines };
}

function parseFence(
  lines: string[],
  start: number,
  slug: string
): { block: InsightBlock; next: number } {
  const opening = /^```([A-Za-z0-9_-]*)\s*$/.exec(lines[start].trim());
  if (!opening) {
    throw new InsightParseError(`Bad fence in ${slug}: ${lines[start]}`);
  }
  const language = opening[1] || "";
  const content: string[] = [];
  let index = start + 1;
  while (index < lines.length && !/^```\s*$/.test(lines[index].trim())) {
    content.push(lines[index]);
    index += 1;
  }
  if (index >= lines.length) {
    throw new InsightParseError(`Unclosed fence in ${slug}`);
  }
  const raw = content.join("\n");
  const block = fenceBlock(language, raw, slug);
  return { block, next: index + 1 };
}

function fenceBlock(language: string, raw: string, slug: string): InsightBlock {
  if (language === "callout") return parseCallout(raw, slug);
  if (language === "chart") return parseChart(raw, slug);
  if (language === "checklist") return parseChecklist(raw);
  return { type: "code", language, code: raw.replace(/\n$/, "") };
}

function parseCallout(raw: string, slug: string): InsightBlock {
  const lines = raw.split("\n");
  const meta: Record<string, string> = {};
  const keys = new Set(["kicker", "stat", "title"]);
  let index = 0;
  while (index < lines.length) {
    const match = /^([A-Za-z]+):\s*(.*)$/.exec(lines[index].trim());
    if (!match || !keys.has(match[1]) || meta[match[1]]) break;
    meta[match[1]] = match[2].trim();
    index += 1;
  }
  if (!meta.title) throw new InsightParseError(`Callout is missing a title in ${slug}`);
  const body = lines
    .slice(index)
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  return {
    type: "callout",
    kicker: meta.kicker,
    stat: meta.stat,
    title: meta.title,
    body: body ? parseInline(body) : [],
  };
}

function parseChart(raw: string, slug: string): ChartBlock {
  const lines = raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  let chartType = "horizontal-bar";
  let title = "";
  let caption = "";
  const points: ChartBlock["points"] = [];

  for (const line of lines) {
    const data = /^(.+?)\s*\|\s*(\d+(?:\.\d+)?)\s*\|\s*(.+)$/.exec(line);
    if (data) {
      const value = Number(data[2]);
      if (!Number.isFinite(value)) {
        throw new InsightParseError(`Chart value is not a number in ${slug}: ${line}`);
      }
      points.push({ label: data[1].trim(), value, detail: data[3].trim() });
      continue;
    }
    const meta = /^([A-Za-z]+):\s*(.*)$/.exec(line);
    if (!meta) throw new InsightParseError(`Bad chart line in ${slug}: ${line}`);
    if (meta[1] === "type") chartType = meta[2].trim();
    else if (meta[1] === "title") title = meta[2].trim();
    else if (meta[1] === "caption") caption = meta[2].trim();
    else throw new InsightParseError(`Unknown chart field "${meta[1]}" in ${slug}`);
  }

  if (!title) throw new InsightParseError(`Chart is missing a title in ${slug}`);
  if (points.length === 0) throw new InsightParseError(`Chart has no rows in ${slug}`);
  return { type: "chart", chartType, title, caption, points };
}

function parseChecklist(raw: string): InsightBlock {
  const items = raw
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.replace(/^[-*]\s+/, ""))
    .filter(Boolean)
    .map((line) => parseInline(line));
  return { type: "checklist", items };
}

function parseList(lines: string[]): InsightBlock {
  const taskItems = lines.map((line) => /^[-*]\s+\[(?: |x|X)\]\s+(.+)$/.exec(line));
  if (taskItems.every(Boolean)) {
    return {
      type: "checklist",
      items: taskItems.map((match) => parseInline(match?.[1] ?? "")),
    };
  }
  const ordered = /^\d+\.\s+/.test(lines[0]);
  const items = lines.map((line) => {
    const text = line.replace(/^(?:[-*]|\d+\.)\s+/, "");
    return parseInline(text);
  });
  return { type: "list", ordered, items };
}

function isListLine(line: string): boolean {
  return /^[-*]\s+\S/.test(line) || /^\d+\.\s+\S/.test(line);
}

function consumeWhile(
  lines: string[],
  start: number,
  predicate: (line: string) => boolean
): { lines: string[]; next: number } {
  const collected: string[] = [];
  let index = start;
  while (index < lines.length && predicate(lines[index])) {
    collected.push(lines[index]);
    index += 1;
  }
  return { lines: collected, next: index };
}

export function parseInline(input: string): Inline[] {
  const nodes: Inline[] = [];
  let text = "";
  let index = 0;

  const pushText = () => {
    if (!text) return;
    nodes.push({ type: "text", text });
    text = "";
  };

  while (index < input.length) {
    if (input.startsWith("**", index)) {
      const end = input.indexOf("**", index + 2);
      if (end !== -1) {
        pushText();
        nodes.push({ type: "strong", children: parseInline(input.slice(index + 2, end)) });
        index = end + 2;
        continue;
      }
    }

    if (input[index] === "`") {
      const end = input.indexOf("`", index + 1);
      if (end !== -1) {
        pushText();
        nodes.push({ type: "code", text: input.slice(index + 1, end) });
        index = end + 1;
        continue;
      }
    }

    if (input[index] === "[") {
      const labelEnd = input.indexOf("]", index + 1);
      if (labelEnd !== -1 && input[labelEnd + 1] === "(") {
        const hrefEnd = input.indexOf(")", labelEnd + 2);
        if (hrefEnd !== -1) {
          const href = input.slice(labelEnd + 2, hrefEnd).trim();
          if (isSafeHref(href)) {
            pushText();
            nodes.push({
              type: "link",
              href,
              children: parseInline(input.slice(index + 1, labelEnd)),
            });
            index = hrefEnd + 1;
            continue;
          }
        }
      }
    }

    if (input[index] === "*" && input[index + 1] !== "*") {
      const end = input.indexOf("*", index + 1);
      if (end !== -1) {
        pushText();
        nodes.push({ type: "em", children: parseInline(input.slice(index + 1, end)) });
        index = end + 1;
        continue;
      }
    }

    text += input[index];
    index += 1;
  }

  pushText();
  return nodes;
}

function isSafeHref(href: string): boolean {
  if (href.startsWith("#")) return true;
  if (href.startsWith("/") && !href.startsWith("//")) return true;
  try {
    const url = new URL(href);
    return url.protocol === "https:" || url.protocol === "http:" || url.protocol === "mailto:";
  } catch {
    return false;
  }
}
