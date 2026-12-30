import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@vercel/analytics", () => ({
  track: vi.fn(),
}));

describe("legacy /industries URL", () => {
  it("permanently redirects /industries and /industries/ to /med-spas", () => {
    const vercel = JSON.parse(
      readFileSync(path.resolve(__dirname, "vercel.json"), "utf8")
    ) as {
      redirects: Array<{ source: string; destination: string; permanent: boolean }>;
    };

    expect(vercel.redirects).toEqual(
      expect.arrayContaining([
        { source: "/industries", destination: "/med-spas", permanent: true },
        { source: "/industries/", destination: "/med-spas", permanent: true },
      ])
    );
  });

  it("does not include /industries in the prerender routes", () => {
    const prerender = readFileSync(
      path.resolve(__dirname, "scripts/prerender.mjs"),
      "utf8"
    );
    const routesStart = prerender.indexOf("const routes = [");
    const routesEnd = prerender.indexOf("];", routesStart);
    const routesBlock = prerender.slice(routesStart, routesEnd);

    expect(routesBlock).toContain('"/med-spas"');
    expect(routesBlock).not.toContain('"/industries"');
  });
});

describe("trackPageView", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it("does not call gtag with event name page_view", async () => {
    const gtag = vi.fn();
    vi.stubGlobal("window", { gtag });

    const { trackPageView } = await import("./client/src/lib/analytics");
    trackPageView("Med Spas", "/med-spas");

    const gtagEventNames = gtag.mock.calls
      .filter((call) => call[0] === "event")
      .map((call) => call[1]);

    expect(gtagEventNames).not.toContain("page_view");
  });
});
