import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { render } from "../entry-prerender";

describe("ProblemSection first-person voice", () => {
  const home = render("/");
  const source = readFileSync(
    path.resolve(__dirname, "../components/ProblemSection.tsx"),
    "utf8"
  );

  it("uses first-person copy for the three leaks heading", () => {
    expect(home).toContain("The three leaks I close first");
    expect(home).not.toContain("leaks we close first");
    expect(home).not.toContain("we project roughly");
  });

  it("uses first-person copy for the projection sentence in source", () => {
    // The projection line only renders after the visitor uses the hero calculator.
    expect(source).toContain("I project roughly");
    expect(source).not.toContain("we project roughly");
    expect(source).toContain("The three leaks I close first");
    expect(source).not.toContain("leaks we close first");
  });
});
