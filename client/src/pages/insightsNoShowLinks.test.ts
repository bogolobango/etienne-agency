import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "../../..");
const LINK = "](/tools/no-show-calculator)";

const ARTICLES = [
  "client/src/content/insights/why-written-cancellation-policies-fail-at-the-front-desk.md",
  "client/src/content/insights/card-on-file-is-not-a-cancellation-policy.md",
];

describe("insights no-show calculator links", () => {
  it("links both cancellation articles to the no-show calculator", () => {
    for (const relative of ARTICLES) {
      const markdown = readFileSync(path.join(ROOT, relative), "utf8");
      expect(markdown, relative).toContain(LINK);
    }
  });

  it("keeps retired benchmark figures out of the insights article style doc", () => {
    const style = readFileSync(path.join(ROOT, "docs/insights-article-style.md"), "utf8");
    expect(style).not.toContain("154");
    expect(style).not.toContain("169");
    expect(style).not.toContain("680");
  });
});
