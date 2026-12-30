import { describe, expect, it } from "vitest";
import { render } from "../entry-prerender";

const HREF = "/tools/no-show-calculator";
const CALCULATOR_LINE =
  "Want just your no-show rate and what it costs? Try the no-show calculator.";

function visibleText(html: string): string {
  return html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
}

describe("no-show calculator links", () => {
  it("adds the calculator line with a link to /tools/no-show-calculator", () => {
    const html = render("/calculator");
    expect(visibleText(html)).toContain(CALCULATOR_LINE);
    expect(html).toMatch(
      new RegExp(`<a[^>]*href="${HREF}"[^>]*>\\s*no-show calculator\\s*</a>`)
    );
  });

  it("adds a footer link named No-show calculator to /tools/no-show-calculator", () => {
    const home = render("/");
    expect(home).toContain("No-show calculator");
    expect(home).toMatch(
      new RegExp(
        `<a[^>]*href="${HREF}"[^>]*>[\\s\\S]*?No-show calculator[\\s\\S]*?</a>`
      )
    );
  });
});
